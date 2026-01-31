import { useState, useCallback } from "react";
import { parsePhoneNumber, type CountryCode } from "libphonenumber-js";

/**
 * Country option for the dropdown.
 * Curated list of common countries with calling codes (e.g. +1 USA, +91 India).
 */
const COUNTRY_OPTIONS: { code: CountryCode; label: string }[] = [
  { code: "US", label: "+1 USA" },
  { code: "CA", label: "+1 Canada" },
  { code: "GB", label: "+44 United Kingdom" },
  { code: "IN", label: "+91 India" },
  { code: "AU", label: "+61 Australia" },
  { code: "DE", label: "+49 Germany" },
  { code: "FR", label: "+33 France" },
  { code: "JP", label: "+81 Japan" },
  { code: "CN", label: "+86 China" },
  { code: "BR", label: "+55 Brazil" },
  { code: "MX", label: "+52 Mexico" },
  { code: "IT", label: "+39 Italy" },
  { code: "ES", label: "+34 Spain" },
  { code: "NL", label: "+31 Netherlands" },
  { code: "KR", label: "+82 South Korea" },
  { code: "RU", label: "+7 Russia" },
  { code: "SG", label: "+65 Singapore" },
  { code: "AE", label: "+971 UAE" },
  { code: "ZA", label: "+27 South Africa" },
  { code: "PL", label: "+48 Poland" },
  { code: "PK", label: "+92 Pakistan" },
  { code: "NG", label: "+234 Nigeria" },
  { code: "PH", label: "+63 Philippines" },
  { code: "VN", label: "+84 Vietnam" },
  { code: "TR", label: "+90 Turkey" },
  { code: "ID", label: "+62 Indonesia" },
  { code: "AR", label: "+54 Argentina" },
  { code: "CO", label: "+57 Colombia" },
  { code: "SA", label: "+966 Saudi Arabia" },
].sort((a, b) => a.label.localeCompare(b.label)) as {
  code: CountryCode;
  label: string;
}[];

type CallStatus = "idle" | "loading" | "success" | "error";

export default function Home() {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>("US");
  const [phoneInput, setPhoneInput] = useState("");
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");

  /**
   * Validate and normalize the phone number to E.164 format.
   * Returns the E.164 string if valid, null otherwise.
   */
  const getValidE164 = useCallback((): string | null => {
    const trimmed = phoneInput.trim();
    if (!trimmed) return null;
    try {
      const parsed = parsePhoneNumber(trimmed, selectedCountry);
      return parsed?.isValid() ? parsed.format("E.164") : null;
    } catch {
      return null;
    }
  }, [phoneInput, selectedCountry]);

  const e164Number = getValidE164();
  const isFormValid = !!e164Number;

  const handleCall = async () => {
    if (!e164Number) return;

    setCallStatus("loading");
    setStatusMessage("");

    try {
      const res = await fetch("/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: e164Number }),
      });

      const data = await res.json();

      if (!res.ok) {
        setCallStatus("error");
        setStatusMessage(data.error || data.message || "Call failed");
        return;
      }

      setCallStatus("success");
      setStatusMessage(data.message || "Call initiated successfully!");
    } catch (err) {
      setCallStatus("error");
      setStatusMessage(
        err instanceof Error ? err.message : "Network error. Please try again."
      );
    }
  };

  return (
    <main
      style={{
        fontFamily: "system-ui, sans-serif",
        maxWidth: 420,
        margin: "2rem auto",
        padding: "1.5rem",
      }}
    >
      <h1 style={{ marginBottom: "1rem" }}>Outbound Call</h1>
      <p style={{ color: "#666", marginBottom: "1.5rem" }}>
        Enter a phone number to place a test call via Twilio.
      </p>

      <div style={{ marginBottom: "1rem" }}>
        <label
          htmlFor="country"
          style={{ display: "block", marginBottom: "0.25rem", fontWeight: 600 }}
        >
          Country
        </label>
        <select
          id="country"
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value as CountryCode)}
          style={{
            width: "100%",
            padding: "0.5rem",
            fontSize: "1rem",
            border: "1px solid #ccc",
            borderRadius: 6,
          }}
        >
          {COUNTRY_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label
          htmlFor="phone"
          style={{ display: "block", marginBottom: "0.25rem", fontWeight: 600 }}
        >
          Phone Number
        </label>
        <input
          id="phone"
          type="tel"
          value={phoneInput}
          onChange={(e) => setPhoneInput(e.target.value)}
          placeholder="e.g. 4155552671"
          style={{
            width: "100%",
            padding: "0.5rem",
            fontSize: "1rem",
            border: "1px solid #ccc",
            borderRadius: 6,
          }}
        />
      </div>

      <button
        onClick={handleCall}
        disabled={!isFormValid || callStatus === "loading"}
        style={{
          width: "100%",
          padding: "0.75rem",
          fontSize: "1rem",
          fontWeight: 600,
          backgroundColor: isFormValid && callStatus !== "loading" ? "#0070f3" : "#ccc",
          color: "white",
          border: "none",
          borderRadius: 6,
          cursor: isFormValid && callStatus !== "loading" ? "pointer" : "not-allowed",
        }}
      >
        {callStatus === "loading" ? "Calling…" : "Call"}
      </button>

      {statusMessage && (
        <div
          role="alert"
          style={{
            marginTop: "1rem",
            padding: "0.75rem",
            borderRadius: 6,
            backgroundColor: callStatus === "success" ? "#d4edda" : "#f8d7da",
            color: callStatus === "success" ? "#155724" : "#721c24",
          }}
        >
          {statusMessage}
        </div>
      )}

      {e164Number && (
        <p style={{ marginTop: "1rem", fontSize: "0.875rem", color: "#666" }}>
          E.164: <code>{e164Number}</code>
        </p>
      )}
    </main>
  );
}
