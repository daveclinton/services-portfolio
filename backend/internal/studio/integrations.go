package studio

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/hkdf"
	"crypto/rand"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"

	"github.com/daveclinton/portfolio/backend/internal/httpx"
	"github.com/jackc/pgx/v5"
)

// Integrations are third party keys the owner pastes into the desk. A key has
// to be used, not just compared, so it is encrypted (AES-256-GCM) rather than
// hashed. The encryption key is derived from RATE_LIMIT_SECRET and never
// stored; rotating that secret means pasting the keys again. A stored key is
// never sent back to the browser, only its mode and last four characters.

type Integration struct {
	Provider  string     `json:"provider"`
	Connected bool       `json:"connected"`
	Mode      string     `json:"mode"`
	Last4     string     `json:"last4"`
	UpdatedAt *time.Time `json:"updated_at"`
}

var paystackKeyPattern = regexp.MustCompile(`^sk_(live|test)_[A-Za-z0-9]{20,100}$`)
var paystackReferencePattern = regexp.MustCompile(`^[A-Za-z0-9._=-]{1,100}$`)

var errNoIntegration = errors.New("integration not connected")

func (s *Service) integrationCipher(provider string) (cipher.AEAD, []byte, error) {
	key, err := hkdf.Key(sha256.New, []byte(s.cfg.RateLimitSecret), nil, "studio-integrations:v1", 32)
	if err != nil {
		return nil, nil, err
	}
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, nil, err
	}
	aead, err := cipher.NewGCM(block)
	// The provider is bound as associated data, so one row can't be swapped into another.
	return aead, []byte("studio-integration:" + provider), err
}

func (s *Service) sealSecret(provider, secret string) ([]byte, error) {
	aead, aad, err := s.integrationCipher(provider)
	if err != nil {
		return nil, err
	}
	nonce := make([]byte, aead.NonceSize())
	if _, err := rand.Read(nonce); err != nil {
		return nil, err
	}
	return aead.Seal(nonce, nonce, []byte(secret), aad), nil
}

func (s *Service) openSecret(provider string, sealed []byte) (string, error) {
	aead, aad, err := s.integrationCipher(provider)
	if err != nil {
		return "", err
	}
	if len(sealed) < aead.NonceSize() {
		return "", errors.New("sealed secret too short")
	}
	plain, err := aead.Open(nil, sealed[:aead.NonceSize()], sealed[aead.NonceSize():], aad)
	return string(plain), err
}

// integrationSecret returns the decrypted key, or errNoIntegration.
func (s *Service) integrationSecret(ctx context.Context, provider string) (string, error) {
	var sealed []byte
	err := s.db.QueryRow(ctx, `SELECT secret FROM studio_integrations WHERE provider=$1`, provider).Scan(&sealed)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", errNoIntegration
	}
	if err != nil {
		return "", err
	}
	secret, err := s.openSecret(provider, sealed)
	if err != nil {
		// Usually RATE_LIMIT_SECRET changed; the owner pastes the key again.
		s.log.Warn("stored integration key could not be decrypted", "provider", provider)
		return "", errNoIntegration
	}
	return secret, nil
}

func (s *Service) integrations(w http.ResponseWriter, r *http.Request) {
	paystack := Integration{Provider: "paystack"}
	var updated time.Time
	err := s.db.QueryRow(r.Context(), `SELECT mode,last4,updated_at FROM studio_integrations WHERE provider='paystack'`).Scan(&paystack.Mode, &paystack.Last4, &updated)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		httpx.Unavailable(w, "Could not load your integrations. Please try again.", 30)
		return
	}
	if err == nil {
		paystack.Connected, paystack.UpdatedAt = true, &updated
	}
	httpx.WriteJSON(w, 200, map[string]any{"integrations": []Integration{paystack}})
}

// connectPaystack checks the key with Paystack before storing it, so a typo
// is caught in the desk and not on a client's thank you page.
func (s *Service) connectPaystack(w http.ResponseWriter, r *http.Request) {
	body, ok := readInput(w, r)
	if !ok {
		return
	}
	key, _ := body["secret_key"].(string)
	key = strings.TrimSpace(key)
	if strings.HasPrefix(key, "pk_") {
		httpx.BadRequest(w, "That’s your public key. Paste the secret key, which starts with sk_live_ or sk_test_.", nil)
		return
	}
	if !paystackKeyPattern.MatchString(key) {
		httpx.BadRequest(w, "Paste a Paystack secret key. It starts with sk_live_ or sk_test_.", nil)
		return
	}
	switch status, err := s.paystackGet(r.Context(), key, "/transaction?perPage=1", nil); {
	case err != nil:
		httpx.Unavailable(w, "Couldn’t reach Paystack to check this key. Please try again.", 30)
		return
	case status == 401:
		httpx.BadRequest(w, "Paystack didn’t accept this key. Copy it again from Settings, API Keys & Webhooks.", nil)
		return
	case status != 200:
		httpx.Unavailable(w, "Paystack couldn’t check this key right now. Please try again.", 30)
		return
	}
	sealed, err := s.sealSecret("paystack", key)
	if err != nil {
		httpx.Unavailable(w, "Could not save this key. Please try again.", 30)
		return
	}
	mode := strings.Split(key, "_")[1]
	var updated time.Time
	err = s.db.QueryRow(r.Context(), `INSERT INTO studio_integrations(provider,secret,mode,last4,updated_at) VALUES('paystack',$1,$2,$3,NOW())
 ON CONFLICT(provider) DO UPDATE SET secret=EXCLUDED.secret,mode=EXCLUDED.mode,last4=EXCLUDED.last4,updated_at=NOW() RETURNING updated_at`, sealed, mode, key[len(key)-4:]).Scan(&updated)
	if err != nil {
		httpx.Unavailable(w, "Could not save this key. Please try again.", 30)
		return
	}
	httpx.WriteJSON(w, 200, Integration{Provider: "paystack", Connected: true, Mode: mode, Last4: key[len(key)-4:], UpdatedAt: &updated})
}

func (s *Service) disconnectPaystack(w http.ResponseWriter, r *http.Request) {
	if _, ok := readInput(w, r); !ok {
		return
	}
	if _, err := s.db.Exec(r.Context(), `DELETE FROM studio_integrations WHERE provider='paystack'`); err != nil {
		httpx.Unavailable(w, "Could not disconnect Paystack. Please try again.", 30)
		return
	}
	httpx.WriteJSON(w, 200, Integration{Provider: "paystack"})
}

type PaystackPayment struct {
	Reference string  `json:"reference"`
	Status    string  `json:"status"`
	Amount    int64   `json:"amount"`
	Currency  string  `json:"currency"`
	PaidAt    *string `json:"paid_at"`
}

// paystackPayment is public: the /paid page asks it whether a reference was
// paid. It answers with the status and amount only, never the payer's details.
func (s *Service) paystackPayment(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	reference := r.PathValue("reference")
	if !paystackReferencePattern.MatchString(reference) {
		httpx.WriteJSON(w, 404, httpx.Problem{Detail: "Payment not found."})
		return
	}
	s.paymentLimit.Sweep()
	if !s.paymentLimit.Allow(s.privacy.Hash("paystack-verify:" + httpx.ClientIP(r, s.cfg.TrustProxyHeaders))).Allowed {
		httpx.WriteJSON(w, 429, httpx.Problem{Detail: "Please wait before checking again."})
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 8*time.Second)
	defer cancel()
	key, err := s.integrationSecret(ctx, "paystack")
	if errors.Is(err, errNoIntegration) {
		httpx.Unavailable(w, "Payment checks are not set up.", 300)
		return
	}
	if err != nil {
		httpx.Unavailable(w, "Could not check this payment.", 30)
		return
	}
	var result struct {
		Data struct {
			Reference string  `json:"reference"`
			Status    string  `json:"status"`
			Amount    int64   `json:"amount"`
			Currency  string  `json:"currency"`
			PaidAt    *string `json:"paid_at"`
		} `json:"data"`
	}
	status, err := s.paystackGet(ctx, key, "/transaction/verify/"+url.PathEscape(reference), &result)
	if err != nil || (status != 200 && status != 400 && status != 404) {
		httpx.Unavailable(w, "Could not check this payment.", 30)
		return
	}
	if status != 200 || result.Data.Status == "" {
		httpx.WriteJSON(w, 404, httpx.Problem{Detail: "Payment not found."})
		return
	}
	d := result.Data
	httpx.WriteJSON(w, 200, PaystackPayment{Reference: d.Reference, Status: d.Status, Amount: d.Amount, Currency: d.Currency, PaidAt: d.PaidAt})
}

func (s *Service) paystackGet(ctx context.Context, key, path string, into any) (int, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, s.paystackURL+path, nil)
	if err != nil {
		return 0, err
	}
	req.Header.Set("Authorization", "Bearer "+key)
	req.Header.Set("Accept", "application/json")
	resp, err := s.http.Do(req)
	if err != nil {
		return 0, err
	}
	defer resp.Body.Close()
	if into != nil && resp.StatusCode == 200 {
		if err := json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(into); err != nil {
			return 0, fmt.Errorf("decode paystack response: %w", err)
		}
	}
	return resp.StatusCode, nil
}
