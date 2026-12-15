package askai

import (
	"context"
	_ "embed"
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

// The whole knowledge base is small (about 30k tokens), so every answer gets
// all of it, not just the top retrieved chunks. Anthropic's Contextual
// Retrieval write-up recommends exactly this below ~200k tokens: it removes
// retrieval misses, and because the text is identical across requests and
// sits at the start of the prompt, OpenAI's automatic prompt caching makes the
// repeated prefix cheaper and faster. Retrieval still runs to point the model
// at the most relevant documents and to fill the citations event.

//go:embed site_facts.md
var additionalSiteFacts string

// Shared with lib/portfolio-data.ts: published identity, contacts and career
// facts have one editable source for the website and the answer model.
//
//go:embed portfolio_facts.json
var portfolioFactsJSON []byte

var siteFacts = func() string {
	published, err := renderPortfolioFacts(portfolioFactsJSON)
	if err != nil {
		panic(fmt.Errorf("embedded portfolio facts: %w", err))
	}
	return published + "\n\n" + strings.TrimSpace(additionalSiteFacts)
}()

func renderPortfolioFacts(data []byte) (string, error) {
	var facts struct {
		Site struct {
			Name, LegalName, JobTitle, URL string
			AlternateNames                 []string
			Location                       struct{ City, Country string }
		}
		Email            struct{ Href string }
		SocialLinks      []struct{ Label, Href string }
		OtherProfiles    []string
		OngoingRoleLabel string
		BackgroundItems  []struct {
			Company, Location, Arrangement, Start, End, Description string
			Highlights                                              []string
		}
	}
	if err := json.Unmarshal(data, &facts); err != nil {
		return "", err
	}
	if facts.Site.Name == "" || facts.Site.URL == "" || !strings.HasPrefix(facts.Email.Href, "mailto:") || len(facts.BackgroundItems) == 0 {
		return "", fmt.Errorf("published identity, email and roles are required")
	}
	var b strings.Builder
	fmt.Fprintf(&b, "# Site facts\n\n## Identity and contact\n\n- Name: %s (legal name %s; also %s).\n- Role: %s, based in %s, %s.\n- Website: %s (writing at /blog, work history at /experience).\n- Email: %s\n",
		facts.Site.Name, facts.Site.LegalName, strings.Join(facts.Site.AlternateNames, ", "), facts.Site.JobTitle,
		facts.Site.Location.City, facts.Site.Location.Country, facts.Site.URL, strings.TrimPrefix(facts.Email.Href, "mailto:"))
	for _, link := range facts.SocialLinks {
		fmt.Fprintf(&b, "- %s: %s\n", link.Label, link.Href)
	}
	for _, link := range facts.OtherProfiles {
		fmt.Fprintf(&b, "- Profile / writing: %s\n", link)
	}
	b.WriteString("\n## Roles listed on the site\n\n")
	for _, role := range facts.BackgroundItems {
		end := firstNonEmpty(role.End, facts.OngoingRoleLabel)
		label := uniqueTrimmed([]string{role.Company, role.Location, role.Arrangement, role.Start + " to " + end}, 4)
		fmt.Fprintf(&b, "- %s: %s\n", strings.Join(label, ", "), role.Description)
		for _, highlight := range role.Highlights {
			fmt.Fprintf(&b, "  - %s\n", highlight)
		}
	}
	return strings.TrimSpace(b.String()), nil
}

type knowledgeSnapshot struct {
	text      string
	documents int
	loadedAt  time.Time
}

// loadKnowledge renders every chunk, grouped by source document in a stable
// order (stable text keeps the prompt cache warm), plus confirmed evidence.
func (s *Service) loadKnowledge(ctx context.Context) (*knowledgeSnapshot, error) {
	rows, err := s.db.Query(ctx, `
		SELECT COALESCE(source_path, ''), COALESCE(source_type, ''), COALESCE(content, '')
		  FROM knowledge_knowledgechunk
		 ORDER BY source_path, id`)
	if err != nil {
		return nil, err
	}
	var b strings.Builder
	b.WriteString(strings.TrimSpace(siteFacts))
	b.WriteString("\n\n# Knowledge base\n")
	documents, currentPath := 0, "\x00"
	for rows.Next() {
		var path, sourceType, content string
		if err := rows.Scan(&path, &sourceType, &content); err != nil {
			rows.Close()
			return nil, err
		}
		if path != currentPath {
			currentPath = path
			documents++
			fmt.Fprintf(&b, "\n## %s (%s)\n", path, sourceType)
		}
		b.WriteString(strings.TrimSpace(content))
		b.WriteString("\n")
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, err
	}

	claims, err := s.db.Query(ctx, `
		SELECT COALESCE(claim, '') FROM knowledge_evidence
		 WHERE confidence = 'confirmed' ORDER BY slug`)
	if err != nil {
		return nil, err
	}
	first := true
	for claims.Next() {
		var claim string
		if err := claims.Scan(&claim); err != nil {
			claims.Close()
			return nil, err
		}
		if first {
			b.WriteString("\n# Confirmed evidence claims\n")
			first = false
		}
		b.WriteString("- ")
		b.WriteString(strings.Join(strings.Fields(claim), " "))
		b.WriteString("\n")
	}
	claims.Close()
	if err := claims.Err(); err != nil {
		return nil, err
	}
	return &knowledgeSnapshot{text: b.String(), documents: documents, loadedAt: time.Now()}, nil
}

// refreshKnowledge reloads the snapshot; on failure the previous one stays.
func (s *Service) refreshKnowledge(ctx context.Context) {
	snapshot, err := s.loadKnowledge(ctx)
	if err != nil {
		s.log.Warn("reload knowledge base", "err", err)
		return
	}
	previous := s.knowledge.Swap(snapshot)
	if previous == nil || previous.text != snapshot.text {
		s.log.Info("knowledge base loaded", "documents", snapshot.documents, "chars", len(snapshot.text))
	}
}
