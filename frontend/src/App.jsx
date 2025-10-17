import { useState, useEffect } from "react";

function App() {
  const [captchaSrc, setCaptchaSrc] = useState("");
  const [captchaValue, setCaptchaValue] = useState("");
  const [complexValue, setComplexValue] = useState("DLND01,DLND02,DLND03,DLND04");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchCaptcha = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/captcha");
      const data = await res.json();
      if (data.captchaSrc) setCaptchaSrc(data.captchaSrc);
    } catch {
      setError("Failed to fetch captcha");
    }
  };

  useEffect(() => {
    fetchCaptcha();
  }, []);

  const handleDownload = async () => {
    if (!captchaValue || !date) {
      setError("Please enter date and captcha");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complexValue, date, causeType: "civil", captchaValue }),
      });

      if (!res.ok) {
        const errData = await res.json();
        setError(errData.error || "Download failed");
        setLoading(false);
        fetchCaptcha();
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "causeLists.zip";
      a.click();
      setLoading(false);
    } catch {
      setError("Download failed. Try again.");
      setLoading(false);
      fetchCaptcha();
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-4 text-center">Download Cause Lists</h1>

      <div className="mb-4">
        <label className="block mb-1 font-medium">Court Complex</label>
        <select
          className="w-full border rounded px-2 py-1"
          value={complexValue}
          onChange={(e) => setComplexValue(e.target.value)}
        >
          <option value="DLND01,DLND02,DLND03,DLND04">Patiala House Court Complex</option>
        </select>
      </div>

      <div className="mb-4">
        <label className="block mb-1 font-medium">Cause List Date</label>
        <input
          type="date"
          className="w-full border rounded px-2 py-1"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className="mb-4">
        <label className="block mb-1 font-medium">Captcha</label>
        {captchaSrc && (
          <img src={captchaSrc} alt="Captcha" className="mb-2 border rounded" />
        )}
        <input
          type="text"
          className="w-full border rounded px-2 py-1"
          placeholder="Enter captcha"
          value={captchaValue}
          onChange={(e) => setCaptchaValue(e.target.value)}
        />
        <button
          onClick={fetchCaptcha}
          className="mt-2 text-sm text-blue-600 hover:underline"
        >
          Refresh Captcha
        </button>
      </div>

      {error && <p className="text-red-500 mb-2">{error}</p>}

      <button
        onClick={handleDownload}
        disabled={loading}
        className="w-full bg-blue-600 text-white font-semibold py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Downloading..." : "Download Cause Lists"}
      </button>
    </div>
  );
}

export default App;
