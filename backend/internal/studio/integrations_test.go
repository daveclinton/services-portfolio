package studio

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/daveclinton/portfolio/backend/internal/config"
)

// Fake keys are assembled at runtime so secret scanners don't mistake them for real ones.
var livePrefix = "sk_" + "live_"
var testPaystackKey = livePrefix + "abcdefghijklmnopqrstuvwx1234"

func TestSealedSecretsOpenOnlyForTheirProviderAndSecret(t *testing.T) {
	s := New(config.Config{RateLimitSecret: strings.Repeat("a", 40)}, nil, slog.Default(), nil)
	sealed, err := s.sealSecret("paystack", testPaystackKey)
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(sealed), testPaystackKey) {
		t.Fatal("sealed secret contains the plain key")
	}
	if got, err := s.openSecret("paystack", sealed); err != nil || got != testPaystackKey {
		t.Fatalf("open = %q, %v", got, err)
	}
	if _, err := s.openSecret("other", sealed); err == nil {
		t.Fatal("a secret opened under another provider")
	}
	rotated := New(config.Config{RateLimitSecret: strings.Repeat("b", 40)}, nil, slog.Default(), nil)
	if _, err := rotated.openSecret("paystack", sealed); err == nil {
		t.Fatal("a secret opened under a different RATE_LIMIT_SECRET")
	}
}

// fakePaystack accepts testPaystackKey and knows one paid reference.
func fakePaystack(t *testing.T) *httptest.Server {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer "+testPaystackKey {
			w.WriteHeader(401)
			return
		}
		switch r.URL.Path {
		case "/transaction":
			_, _ = w.Write([]byte(`{"status":true,"data":[]}`))
		case "/transaction/verify/paid_ref_1":
			_, _ = w.Write([]byte(`{"status":true,"data":{"reference":"paid_ref_1","status":"success","amount":15000,"currency":"USD","paid_at":"2026-12-02T10:00:00.000Z","customer":{"email":"client@example.com"}}}`))
		default:
			w.WriteHeader(400)
			_, _ = w.Write([]byte(`{"status":false,"message":"Transaction reference not found"}`))
		}
	}))
	t.Cleanup(server.Close)
	return server
}

func TestPaystackKeyIsCheckedStoredEncryptedAndUsedForPublicChecks(t *testing.T) {
	f := newFixture(t)
	f.s.paystackURL = fakePaystack(t).URL

	public := func(reference string) *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		f.handler.ServeHTTP(w, httptest.NewRequest("GET", "/payments/paystack/"+reference, nil))
		return w
	}
	if w := public("paid_ref_1"); w.Code != 503 {
		t.Fatalf("check before connecting = %d", w.Code)
	}
	for _, key := range []string{"pk_" + "live_abcdefghijklmnopqrstuvwx1234", "nonsense", livePrefix + "wrongwrongwrongwrongwrong"} {
		if w := f.request("POST", "/admin/newsletters/integrations/paystack", map[string]any{"secret_key": key}); w.Code != 400 {
			t.Fatalf("connect %q = %d %s", key, w.Code, w.Body)
		}
	}
	w := f.request("POST", "/admin/newsletters/integrations/paystack", map[string]any{"secret_key": " " + testPaystackKey + " "})
	if w.Code != 200 || strings.Contains(w.Body.String(), testPaystackKey) {
		t.Fatalf("connect = %d %s", w.Code, w.Body)
	}
	var stored []byte
	if err := f.s.db.QueryRow(t.Context(), `SELECT secret FROM studio_integrations WHERE provider='paystack'`).Scan(&stored); err != nil || strings.Contains(string(stored), testPaystackKey) {
		t.Fatalf("stored secret is readable or missing: %v", err)
	}
	w = f.request("GET", "/admin/newsletters/integrations", nil)
	var listed struct{ Integrations []Integration }
	if err := json.Unmarshal(w.Body.Bytes(), &listed); err != nil || len(listed.Integrations) != 1 || !listed.Integrations[0].Connected || listed.Integrations[0].Mode != "live" || listed.Integrations[0].Last4 != "1234" || strings.Contains(w.Body.String(), testPaystackKey) {
		t.Fatalf("integrations = %s", w.Body)
	}

	w = public("paid_ref_1")
	if w.Code != 200 || strings.Contains(w.Body.String(), "client@example.com") {
		t.Fatalf("paid check = %d %s", w.Code, w.Body)
	}
	var payment PaystackPayment
	if err := json.Unmarshal(w.Body.Bytes(), &payment); err != nil || payment.Status != "success" || payment.Amount != 15000 || payment.Currency != "USD" {
		t.Fatalf("payment = %+v %v", payment, err)
	}
	if w := public("unknown_ref"); w.Code != 404 {
		t.Fatalf("unknown reference = %d", w.Code)
	}
	if w := public("bad%2Fref"); w.Code != 404 {
		t.Fatalf("malformed reference = %d", w.Code)
	}

	if w := f.request("POST", "/admin/newsletters/integrations/paystack/disconnect", map[string]any{}); w.Code != 200 {
		t.Fatalf("disconnect = %d", w.Code)
	}
	if w := public("paid_ref_1"); w.Code != 503 {
		t.Fatalf("check after disconnecting = %d", w.Code)
	}
}

func TestIntegrationsAreOwnerOnly(t *testing.T) {
	f := newFixture(t)
	r := httptest.NewRequest("POST", "/admin/newsletters/integrations/paystack", strings.NewReader(`{"secret_key":"`+testPaystackKey+`"}`))
	r.Header.Set("Content-Type", "application/json")
	r.Header.Set("Origin", f.s.cfg.SiteURL)
	w := httptest.NewRecorder()
	f.handler.ServeHTTP(w, r)
	if w.Code != 401 {
		t.Fatalf("signed out connect = %d", w.Code)
	}
}
