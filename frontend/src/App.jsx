import { useEffect, useMemo, useState } from "react";
import API from "./api";

function App() {
  // ============================================================
  // AUTH
  // ============================================================

  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("access_token")
  );

  const [isRegistering, setIsRegistering] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // ============================================================
  // SCAN
  // ============================================================

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanMessage, setScanMessage] = useState("");

  // ============================================================
  // HISTORY
  // ============================================================

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedScan, setSelectedScan] = useState(null);

  // ============================================================
  // PATIENT PROFILE
  // ============================================================

  const [profile, setProfile] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const [profileForm, setProfileForm] = useState({
    age: "",
    gender: "",
    phone: "",
    medical_history: "",
  });

  // ============================================================
  // CHATBOT
  // ============================================================

  const [chatMessage, setChatMessage] = useState("");
  const [chatResponse, setChatResponse] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // ============================================================
  // CLINIC LOCATOR
  // ============================================================

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  // ============================================================
  // DISEASE INFO
  // ============================================================

  const diseaseInfo = {
    akiec: {
      name: "Actinic Keratosis",
      description:
        "A rough, scaly skin lesion often associated with long-term sun exposure.",
      advice:
        "Use sun protection and consider dermatology evaluation for persistent or changing lesions.",
      accent: "teal",
    },
    bcc: {
      name: "Basal Cell Carcinoma",
      description:
        "A common form of skin cancer that often appears on sun-exposed skin.",
      advice:
        "Professional evaluation is recommended for proper diagnosis and treatment.",
      accent: "rose",
    },
    bkl: {
      name: "Benign Keratosis",
      description:
        "A group of common non-cancerous skin growths.",
      advice:
        "Monitor changes and consult a dermatologist if the lesion becomes concerning.",
      accent: "violet",
    },
    df: {
      name: "Dermatofibroma",
      description:
        "A common benign skin growth that often appears as a firm small bump.",
      advice:
        "Usually benign, but seek professional evaluation if it changes or becomes painful.",
      accent: "blue",
    },
    mel: {
      name: "Melanoma",
      description:
        "A serious skin cancer involving pigment-producing cells.",
      advice:
        "Prompt evaluation by a qualified dermatologist or medical professional is recommended.",
      accent: "rose",
    },
    nv: {
      name: "Melanocytic Nevus",
      description:
        "A common benign skin lesion, often known as a mole.",
      advice:
        "Monitor changes in size, shape, color, or appearance and seek professional evaluation when concerned.",
      accent: "blue",
    },
    vasc: {
      name: "Vascular Lesion",
      description:
        "A skin lesion associated with blood vessels.",
      advice:
        "A dermatologist can determine the exact type and whether treatment is needed.",
      accent: "violet",
    },
  };

  // ============================================================
  // HELPERS
  // ============================================================

  const token = () =>
    localStorage.getItem("access_token");

  const authHeaders = () => ({
    Authorization: `Bearer ${token()}`,
  });

  const normalizePrediction = (prediction) =>
    String(prediction || "")
      .trim()
      .toLowerCase();

  const diseaseFor = (prediction) =>
    diseaseInfo[normalizePrediction(prediction)] || {
      name: prediction || "Unknown",
      description:
        "No additional condition information is available for this prediction.",
      advice:
        "Consult a qualified medical professional if you have concerns.",
      accent: "blue",
    };

  const confidenceFor = (data) =>
    Number(
      data?.confidence ??
        data?.confidence_percentage ??
        0
    );

  const confidenceLevel = (value) => {
    if (value >= 85) return "High";
    if (value >= 70) return "Moderate";
    return "Low";
  };

  const totalScans = history.length;

  const latestPrediction = useMemo(() => {
    if (!history.length) return null;
    return history[0];
  }, [history]);

  const profileComplete = Boolean(
    profile &&
      (
        profile.age !== null ||
        profile.gender ||
        profile.phone ||
        profile.medical_history
      )
  );

  // ============================================================
  // LOGIN
  // ============================================================

  const login = async (e) => {
    e.preventDefault();

    setAuthMessage("");
    setAuthLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email: loginForm.email.trim(),
        password: loginForm.password,
      });

      localStorage.setItem(
        "access_token",
        response.data.access_token
      );

      setLoggedIn(true);
      setAuthMessage("");

      setLoginForm({
        email: "",
        password: "",
      });
    } catch (error) {
      console.error("Login error:", error);

      setAuthMessage(
        error.response?.data?.detail ||
          "Login failed. Check your email and password."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // ============================================================
  // REGISTER
  // ============================================================

  const register = async (e) => {
    e.preventDefault();

    setAuthMessage("");

    if (
      !registerForm.name.trim() ||
      !registerForm.email.trim() ||
      !registerForm.password
    ) {
      setAuthMessage(
        "Please enter your name, email, and password."
      );
      return;
    }

    if (registerForm.password.length < 6) {
      setAuthMessage(
        "Password must contain at least 6 characters."
      );
      return;
    }

    setAuthLoading(true);

    try {
      await API.post("/auth/register", {
        name: registerForm.name.trim(),
        email: registerForm.email.trim(),
        password: registerForm.password,
      });

      setRegisterForm({
        name: "",
        email: "",
        password: "",
      });

      setIsRegistering(false);

      setLoginForm({
        email: registerForm.email.trim(),
        password: "",
      });

      setAuthMessage(
        "Account created successfully. Please sign in."
      );
    } catch (error) {
      console.error("Registration error:", error);

      setAuthMessage(
        error.response?.data?.detail ||
          "Registration failed. Please try again."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // ============================================================
  // LOGOUT
  // ============================================================

  const logout = () => {
    localStorage.removeItem("access_token");

    setLoggedIn(false);
    setProfile(null);
    setHistory([]);
    setResult(null);
    setSelectedScan(null);
    setFile(null);
    setPreview(null);
    setChatResponse("");
    setChatMessage("");
    setScanMessage("");
    setProfileMessage("");
    setLocationMessage("");
  };

  // ============================================================
  // HISTORY
  // ============================================================

  const loadHistory = async () => {
    if (!token()) return;

    try {
      setHistoryLoading(true);

      const response = await API.get(
        "/images/history"
      );

      setHistory(response.data || []);
    } catch (error) {
      console.error("History error:", error);

      if (error.response?.status === 401) {
        logout();
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  // ============================================================
  // PATIENT PROFILE
  // ============================================================

  const loadProfile = async () => {
    if (!token()) return;

    try {
      setProfileLoading(true);

      const response = await API.get(
        "/patient/profile"
      );

      setProfile(response.data);

      setProfileForm({
        age: response.data.age ?? "",
        gender: response.data.gender ?? "",
        phone: response.data.phone ?? "",
        medical_history:
          response.data.medical_history ?? "",
      });
    } catch (error) {
      if (error.response?.status === 404) {
        setProfile(null);
      } else if (error.response?.status === 401) {
        logout();
      } else {
        console.error(
          "Profile loading failed:",
          error
        );
      }
    } finally {
      setProfileLoading(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();

    if (!token()) return;

    setProfileLoading(true);
    setProfileMessage("");

    const payload = {
      age:
        profileForm.age === ""
          ? null
          : Number(profileForm.age),
      gender:
        profileForm.gender.trim() || null,
      phone:
        profileForm.phone.trim() || null,
      medical_history:
        profileForm.medical_history.trim() || null,
    };

    try {
      const response = profile
        ? await API.put(
            "/patient/profile",
            payload
          )
        : await API.post(
            "/patient/profile",
            payload
          );

      setProfile(response.data);

      setProfileForm({
        age: response.data.age ?? "",
        gender: response.data.gender ?? "",
        phone: response.data.phone ?? "",
        medical_history:
          response.data.medical_history ?? "",
      });

      setProfileMessage(
        profile
          ? "Profile updated successfully."
          : "Profile created successfully."
      );
    } catch (error) {
      console.error(
        "Profile save failed:",
        error
      );

      setProfileMessage(
        error.response?.data?.detail ||
          "Unable to save profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const deleteProfile = async () => {
    if (!token()) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your patient profile?"
    );

    if (!confirmed) return;

    try {
      setProfileLoading(true);

      await API.delete("/patient/profile");

      setProfile(null);

      setProfileForm({
        age: "",
        gender: "",
        phone: "",
        medical_history: "",
      });

      setProfileMessage(
        "Profile deleted successfully."
      );
    } catch (error) {
      console.error(
        "Profile deletion failed:",
        error
      );

      setProfileMessage(
        error.response?.data?.detail ||
          "Unable to delete profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // ============================================================
  // FILE SELECT
  // ============================================================

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];

    if (!selected) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(selected.type)) {
      setFile(null);
      setPreview(null);
      setScanMessage(
        "Please upload a JPG or PNG image."
      );
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      setFile(null);
      setPreview(null);
      setScanMessage(
        "Image size must be less than 10 MB."
      );
      return;
    }

    setFile(selected);
    setResult(null);
    setScanMessage("");
    setChatResponse("");

    setPreview(
      URL.createObjectURL(selected)
    );
  };

  // ============================================================
  // UPLOAD + PREDICT
  // ============================================================

  const uploadImage = async () => {
    if (!file) {
      setScanMessage(
        "Choose a skin image first."
      );
      return;
    }

    if (!token()) {
      setScanMessage(
        "Your session has expired. Please log in again."
      );
      logout();
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setScanMessage("");
      setResult(null);
      setChatResponse("");

      const response = await API.post(
        "/images/upload",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      setResult(response.data);
      setScanMessage(
        "Analysis completed successfully."
      );

      await loadHistory();
    } catch (error) {
      console.error(
        "Upload error:",
        error
      );

      setScanMessage(
        error.response?.data?.detail ||
          "Image analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // VIEW SCAN
  // ============================================================

  const viewScanDetails = async (scan) => {
    const imageId =
      scan.image_id ?? scan.id;

    if (!imageId) return;

    try {
      const response = await API.get(
        `/images/${imageId}`
      );

      setSelectedScan(response.data);
    } catch (error) {
      console.error(
        "Scan details error:",
        error
      );

      setSelectedScan(scan);
    }
  };

  // ============================================================
  // DELETE SCAN
  // ============================================================

  const deleteScan = async (scan) => {
    const imageId =
      scan.image_id ?? scan.id;

    if (!imageId) return;

    const confirmed = window.confirm(
      "Delete this scan from your history?"
    );

    if (!confirmed) return;

    try {
      await API.delete(
        `/images/${imageId}`
      );

      setHistory((current) =>
        current.filter(
          (item) =>
            (item.image_id ?? item.id) !==
            imageId
        )
      );

      if (
        selectedScan &&
        (selectedScan.image_id ??
          selectedScan.id) === imageId
      ) {
        setSelectedScan(null);
      }

      setScanMessage(
        "Scan deleted successfully."
      );
    } catch (error) {
      console.error(
        "Delete scan error:",
        error
      );

      setScanMessage(
        error.response?.data?.detail ||
          "Unable to delete the scan."
      );
    }
  };

  // ============================================================
  // CHATBOT
  // ============================================================

  const sendChat = async (e) => {
    e?.preventDefault();

    if (!chatMessage.trim()) return;

    if (!token()) {
      setChatResponse(
        "Please log in again to use the assistant."
      );
      return;
    }

    try {
      setChatLoading(true);

      const response = await API.post(
        "/chat/",
        {
          message: chatMessage.trim(),
          prediction:
            result?.prediction || null,
          confidence:
            result?.confidence !== undefined
              ? Number(result.confidence)
              : null,
        }
      );

      setChatResponse(
        response.data.response
      );
    } catch (error) {
      console.error(
        "Chat error:",
        error
      );

      setChatResponse(
        error.response?.data?.detail ||
          "Unable to contact MedAI Assistant."
      );
    } finally {
      setChatLoading(false);
    }
  };

  const quickChat = (text) => {
    setChatMessage(text);
    setTimeout(() => {
      const event = {
        preventDefault: () => {},
      };
      sendChat(event);
    }, 0);
  };

  // ============================================================
  // CLINIC LOCATOR
  // ============================================================

  const findNearbyClinics = () => {
    if (!navigator.geolocation) {
      setLocationMessage(
        "Location services are not supported by this browser."
      );
      return;
    }

    setLocationLoading(true);
    setLocationMessage("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } =
          position.coords;

        const url =
          `https://www.google.com/maps/search/dermatologist/@` +
          `${latitude},${longitude},14z`;

        window.open(url, "_blank");

        setLocationMessage(
          "Nearby dermatologists opened in Google Maps."
        );

        setLocationLoading(false);
      },
      (error) => {
        console.error(
          "Location error:",
          error
        );

        setLocationMessage(
          "Location access was denied. Allow location permission and try again."
        );

        setLocationLoading(false);
      }
    );
  };

  // ============================================================
  // INIT
  // ============================================================

  useEffect(() => {
    if (!loggedIn) return;

    loadHistory();
    loadProfile();
  }, [loggedIn]);

  // ============================================================
  // AUTH SCREEN
  // ============================================================

  if (!loggedIn) {
    return (
      <div className="auth-shell">
        <style>{css}</style>

        <div className="auth-orb auth-orb-one" />
        <div className="auth-orb auth-orb-two" />

        <div className="auth-card">

          <MedAILogo large />

          <div className="auth-copy">
            <span className="eyebrow">
              AI DERMATOLOGY PLATFORM
            </span>

            <h1>
              {isRegistering
                ? "Create your MedAI account"
                : "Welcome back"}
            </h1>

            <p>
              {isRegistering
                ? "Start your personalized skin-health workspace."
                : "Your AI-powered skin health workspace."}
            </p>
          </div>

          {isRegistering ? (
            <form
              onSubmit={register}
              className="auth-form"
            >
              <Field
                label="Full name"
                value={registerForm.name}
                placeholder="Enter your name"
                onChange={(value) =>
                  setRegisterForm((current) => ({
                    ...current,
                    name: value,
                  }))
                }
              />

              <Field
                label="Email"
                type="email"
                value={registerForm.email}
                placeholder="you@example.com"
                onChange={(value) =>
                  setRegisterForm((current) => ({
                    ...current,
                    email: value,
                  }))
                }
              />

              <Field
                label="Password"
                type="password"
                value={registerForm.password}
                placeholder="Minimum 6 characters"
                onChange={(value) =>
                  setRegisterForm((current) => ({
                    ...current,
                    password: value,
                  }))
                }
              />

              <button
                className="gradient-button full"
                disabled={authLoading}
              >
                {authLoading
                  ? "Creating account..."
                  : "Create Account →"}
              </button>

              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setIsRegistering(false);
                  setAuthMessage("");
                }}
              >
                ← Back to Sign In
              </button>
            </form>
          ) : (
            <form
              onSubmit={login}
              className="auth-form"
            >
              <Field
                label="Email"
                type="email"
                value={loginForm.email}
                placeholder="you@example.com"
                onChange={(value) =>
                  setLoginForm((current) => ({
                    ...current,
                    email: value,
                  }))
                }
              />

              <Field
                label="Password"
                type="password"
                value={loginForm.password}
                placeholder="Enter your password"
                onChange={(value) =>
                  setLoginForm((current) => ({
                    ...current,
                    password: value,
                  }))
                }
              />

              <button
                className="gradient-button full"
                disabled={authLoading}
              >
                {authLoading
                  ? "Signing in..."
                  : "Sign In →"}
              </button>

              <div className="auth-switch">
                <span>
                  Don't have an account?
                </span>

                <button
                  type="button"
                  className="text-button accent"
                  onClick={() => {
                    setIsRegistering(true);
                    setAuthMessage("");
                  }}
                >
                  Create Account
                </button>
              </div>
            </form>
          )}

          {authMessage && (
            <div className="auth-message">
              {authMessage}
            </div>
          )}

          <div className="auth-footnote">
            AI predictions are informational
            and do not replace professional
            medical diagnosis.
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // MAIN DASHBOARD
  // ============================================================

  return (
    <div className="app-shell">
      <style>{css}</style>

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="noise-overlay" />

      {/* TOP NAV */}

      <header className="topbar">
        <a
          className="brand-link"
          href="#dashboard"
        >
          <MedAILogo />

          <div className="brand-copy">
            <strong>MedAI</strong>
            <span>Skin Health Intelligence</span>
          </div>
        </a>

        <nav className="nav-links">
          <a href="#dashboard">Dashboard</a>
          <a href="#scan">Scan</a>
          <a href="#history">History</a>
          <a href="#assistant">Assistant</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="topbar-actions">
          <div className="system-status">
            <span className="status-dot" />
            AI Model Online
          </div>

          <button
            className="ghost-button"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </header>

      <main
        id="dashboard"
        className="page-container"
      >

        {/* HERO */}

        <section className="hero-section">

          <div className="hero-content">

            <div className="hero-pill">
              <span className="pulse-dot" />
              AI POWERED • PATIENT FIRST
            </div>

            <h1>
              Understand your skin.
              <br />
              <span>Make better next steps.</span>
            </h1>

            <p>
              MedAI analyzes skin images using
              your trained model and turns the
              prediction into a clear,
              patient-friendly report.
            </p>

            <div className="hero-actions">
              <a
                className="gradient-button"
                href="#scan"
              >
                Start a Scan
                <span>↗</span>
              </a>

              <a
                className="outline-button"
                href="#assistant"
              >
                Ask MedAI
              </a>
            </div>

          </div>

          <div className="hero-visual">
            <div className="hero-glow" />

            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />

            <div className="hero-logo-card">
              <MedAILogo large />
              <div className="hero-logo-text">
                <span>MEDICAL AI</span>
                <strong>Skin Insight Engine</strong>
              </div>
            </div>

            <div className="floating-chip chip-one">
              <span className="chip-icon">✦</span>
              Image analysis
            </div>

            <div className="floating-chip chip-two">
              <span className="chip-icon">◉</span>
              Patient profile
            </div>

            <div className="floating-chip chip-three">
              <span className="chip-icon">⌖</span>
              Care locator
            </div>
          </div>
        </section>

        {/* SUMMARY */}

        <section className="summary-grid">

          <StatCard
            icon="◉"
            label="Total scans"
            value={totalScans}
            meta="Stored in history"
          />

          <StatCard
            icon="✦"
            label="Latest prediction"
            value={
              latestPrediction
                ? diseaseFor(
                    latestPrediction.prediction
                  ).name
                : "No scans yet"
            }
            meta={
              latestPrediction
                ? `${confidenceFor(
                    latestPrediction
                  ).toFixed(2)}% confidence`
                : "Upload an image to begin"
            }
            wide
          />

          <StatCard
            icon="◌"
            label="Profile"
            value={
              profileComplete
                ? "Complete"
                : "Not set"
            }
            meta={
              profileComplete
                ? "Patient data saved"
                : "Add your details"
            }
          />

        </section>

        {/* SCAN */}

        <section
          id="scan"
          className="panel-section"
        >
          <PanelHeading
            eyebrow="STEP 01"
            title="Skin Image Analysis"
            subtitle="Upload a clear JPG or PNG image up to 10 MB."
          />

          <div className="scan-layout">

            <div className="upload-panel">

              {preview ? (
                <div className="preview-frame">
                  <img
                    src={preview}
                    alt="Selected skin"
                  />

                  <div className="preview-badge">
                    IMAGE READY
                  </div>
                </div>
              ) : (
                <div className="dropzone">

                  <div className="drop-icon">
                    ↑
                  </div>

                  <h3>
                    Drop your image here
                  </h3>

                  <p>
                    or choose an image from your device
                  </p>

                  <span>
                    JPG / PNG • max 10 MB
                  </span>
                </div>
              )}

              <div className="upload-actions">

                <label className="outline-button upload-label">
                  Choose Image

                  <input
                    type="file"
                    hidden
                    accept="image/jpeg,image/png"
                    onChange={handleFileChange}
                  />
                </label>

                <button
                  className={
                    loading
                      ? "disabled-button"
                      : "gradient-button"
                  }
                  onClick={uploadImage}
                  disabled={loading}
                >
                  {loading
                    ? "Analyzing..."
                    : "Analyze Image →"}
                </button>

              </div>

              {file && (
                <div className="file-pill">
                  <span />
                  {file.name}
                </div>
              )}

              {scanMessage && (
                <div
                  className={
                    scanMessage.includes(
                      "success"
                    ) ||
                    scanMessage.includes(
                      "completed"
                    )
                      ? "success-message"
                      : "error-message"
                  }
                >
                  {scanMessage}
                </div>
              )}

            </div>

            <div className="scan-side-card">

              <div className="mini-card-icon">
                ✦
              </div>

              <h3>
                Better images,
                clearer analysis
              </h3>

              <p>
                Use good lighting and keep the
                lesion visible. Avoid heavy
                filters or blurry images.
              </p>

              <div className="mini-list">
                <div>
                  <span>01</span>
                  Natural lighting
                </div>

                <div>
                  <span>02</span>
                  Focus on the lesion
                </div>

                <div>
                  <span>03</span>
                  Avoid filters
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* RESULT */}

        {result && (
          <section className="report-panel">

            <div className="report-header">

              <div>
                <span className="section-eyebrow">
                  ANALYSIS COMPLETE
                </span>

                <h2>
                  Your AI skin report
                </h2>

                <p>
                  A model prediction with
                  patient-friendly context.
                </p>
              </div>

              <div className="success-mark">
                ✓
              </div>
            </div>

            <div className="report-main">

              <div className="diagnosis-block">

                <span className="label-caps">
                  PREDICTED CONDITION
                </span>

                <h3>
                  {
                    diseaseFor(
                      result.prediction
                    ).name
                  }
                </h3>

                <div className="code-tag">
                  Code&nbsp;
                  {result.prediction}
                </div>

                <div className="result-status-row">
                  <span className={`severity-pill ${normalizePrediction(result.prediction) === "mel" || normalizePrediction(result.prediction) === "bcc" ? "severity-alert" : "severity-stable"}`}>
                    {normalizePrediction(result.prediction) === "mel" || normalizePrediction(result.prediction) === "bcc"
                      ? "Professional review recommended"
                      : "Monitor and review changes"}
                  </span>
                </div>

                <p className="diagnosis-copy">
                  {
                    diseaseFor(
                      result.prediction
                    ).description
                  }
                </p>

              </div>

              <div className="confidence-panel">

                <div
                  className="confidence-ring"
                  style={{
                    background: `conic-gradient(
                      #27e0b0 ${
                        Math.min(
                          confidenceFor(
                            result
                          ),
                          100
                        ) * 3.6
                      }deg,
                      rgba(255,255,255,0.07) 0deg
                    )`,
                  }}
                >
                  <div className="confidence-inner">
                    <strong>
                      {confidenceFor(
                        result
                      ).toFixed(1)}
                    </strong>

                    <span>%</span>
                  </div>
                </div>

                <span className="label-caps">
                  MODEL CONFIDENCE
                </span>

                <strong className="confidence-level">
                  {confidenceLevel(
                    confidenceFor(result)
                  )}
                </strong>

                <p>
                  Confidence reflects the model's
                  output. It does not confirm a
                  medical diagnosis.
                </p>

              </div>
            </div>

            <div className="report-grid">

              <div className="report-info-card">

                <div className="report-icon">
                  i
                </div>

                <div>
                  <span className="label-caps">
                    ABOUT THE CONDITION
                  </span>

                  <p>
                    {
                      diseaseFor(
                        result.prediction
                      ).description
                    }
                  </p>
                </div>
              </div>

              <div className="report-info-card">

                <div className="report-icon violet">
                  →
                </div>

                <div>
                  <span className="label-caps">
                    RECOMMENDED NEXT STEP
                  </span>

                  <p className="next-step-copy">
                    {
                      diseaseFor(
                        result.prediction
                      ).advice
                    }
                  </p>

                  <div className="next-step-callout">
                    <span>NEXT STEP</span>
                    <strong>
                      {normalizePrediction(result.prediction) === "mel" || normalizePrediction(result.prediction) === "bcc"
                        ? "Consider prompt dermatology review"
                        : "Keep the result in your scan history"}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="report-meta">

              <div>
                <span>Filename</span>
                <strong>
                  {result.filename ||
                    "Not available"}
                </strong>
              </div>

              <div>
                <span>Image ID</span>
                <strong>
                  #{result.image_id ||
                    "—"}
                </strong>
              </div>

              <div>
                <span>Confidence</span>
                <strong>
                  {confidenceFor(
                    result
                  ).toFixed(2)}
                  %
                </strong>
              </div>
            </div>

            <div className="medical-banner">
              <span>⚕</span>
              <p>
                <strong>
                  Medical disclaimer:
                </strong>{" "}
                MedAI provides informational
                predictions only. Use a qualified
                medical professional for diagnosis
                and treatment decisions.
              </p>
            </div>
          </section>
        )}

        {/* HISTORY */}

        <section
          id="history"
          className="panel-section"
        >
          <div className="section-heading-row">

            <PanelHeading
              eyebrow="YOUR DATA"
              title="Scan History"
              subtitle="Your saved analyses and model results."
              noMargin
            />

            <button
              className="ghost-button"
              onClick={() => loadHistory()}
              disabled={historyLoading}
            >
              ↻{" "}
              {historyLoading
                ? "Loading"
                : "Refresh"}
            </button>

          </div>

          {!history.length ? (
            <div className="empty-panel">
              <div className="empty-symbol">
                ◌
              </div>

              <h3>
                No scan history yet
              </h3>

              <p>
                Upload your first image and
                your analysis will appear here.
              </p>

              <a
                className="gradient-button"
                href="#scan"
              >
                Start a Scan →
              </a>
            </div>
          ) : (
            <div className="history-grid">
              {history.map((scan, index) => {
                const imageId =
                  scan.image_id ??
                  scan.id ??
                  index + 1;

                const disease =
                  diseaseFor(
                    scan.prediction
                  );

                const confidence =
                  confidenceFor(scan);

                return (
                  <article
                    key={imageId}
                    className="history-card"
                  >
                    <div className="history-card-top">
                      <span className="history-number">
                        #{imageId}
                      </span>

                      <span className="history-code">
                        {scan.prediction ||
                          "Unknown"}
                      </span>
                    </div>

                    <h3>
                      {disease.name}
                    </h3>

                    <div className="history-confidence">
                      <div>
                        <span>
                          Confidence
                        </span>
                        <strong>
                          {confidence.toFixed(2)}%
                        </strong>
                      </div>

                      <div className="bar">
                        <span
                          style={{
                            width: `${Math.min(
                              confidence,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    {scan.created_at && (
                      <p className="history-date">
                        {new Date(
                          scan.created_at
                        ).toLocaleString()}
                      </p>
                    )}

                    <div className="history-actions">
                      <button
                        className="small-outline"
                        onClick={() =>
                          viewScanDetails(
                            scan
                          )
                        }
                      >
                        View Details
                      </button>

                      <button
                        className="small-danger"
                        onClick={() =>
                          deleteScan(scan)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* SELECTED SCAN */}

        {selectedScan && (
          <section className="details-panel">

            <div className="section-heading-row">
              <PanelHeading
                eyebrow="SCAN DETAILS"
                title="Analysis Details"
                subtitle="Stored information for this result."
                noMargin
              />

              <button
                className="icon-button"
                onClick={() =>
                  setSelectedScan(null)
                }
              >
                ×
              </button>
            </div>

            <div className="details-grid">

              <Detail
                label="Image ID"
                value={`#${
                  selectedScan.image_id ??
                  selectedScan.id ??
                  "—"
                }`}
              />

              <Detail
                label="Condition"
                value={
                  diseaseFor(
                    selectedScan.prediction
                  ).name
                }
              />

              <Detail
                label="Prediction Code"
                value={
                  selectedScan.prediction ||
                  "—"
                }
              />

              <Detail
                label="Confidence"
                value={`${confidenceFor(
                  selectedScan
                ).toFixed(2)}%`}
              />

              <Detail
                label="Filename"
                value={
                  selectedScan.filename ||
                  "—"
                }
              />

              <Detail
                label="Created"
                value={
                  selectedScan.created_at
                    ? new Date(
                        selectedScan.created_at
                      ).toLocaleString()
                    : "—"
                }
              />
            </div>
          </section>
        )}

        {/* PATIENT PROFILE */}

        <section
          id="profile"
          className="panel-section"
        >
          <div className="section-heading-row">

            <PanelHeading
              eyebrow="PATIENT CARE"
              title="My Profile"
              subtitle="Your saved patient information."
              noMargin
            />

            <button
              className="ghost-button"
              onClick={() => {
                setProfileOpen(
                  (current) => !current
                );

                if (!profileOpen) {
                  loadProfile();
                }
              }}
            >
              {profileOpen
                ? "Close"
                : "Open Profile"}
            </button>
          </div>

          {profileOpen && (
            <div className="profile-layout">

              <div className="profile-side">

                <div className="profile-avatar">
                  {profile?.gender ===
                  "Female"
                    ? "♀"
                    : profile?.gender ===
                      "Male"
                    ? "♂"
                    : "✦"}
                </div>

                <h3>
                  {profileComplete
                    ? "Profile saved"
                    : "Complete your profile"}
                </h3>

                <p>
                  Keep your patient information
                  available for your MedAI
                  workspace.
                </p>

                <div className="profile-status">
                  <span />
                  {profileComplete
                    ? "Profile active"
                    : "Profile not set"}
                </div>
              </div>

              <form
                className="profile-form"
                onSubmit={saveProfile}
              >
                <div className="profile-form-grid">

                  <Field
                    label="Age"
                    type="number"
                    value={profileForm.age}
                    placeholder="21"
                    min="0"
                    max="150"
                    onChange={(value) =>
                      setProfileForm(
                        (current) => ({
                          ...current,
                          age: value,
                        })
                      )
                    }
                  />

                  <div className="field">
                    <label>Gender</label>

                    <select
                      value={profileForm.gender}
                      onChange={(e) =>
                        setProfileForm(
                          (current) => ({
                            ...current,
                            gender:
                              e.target.value,
                          })
                        )
                      }
                    >
                      <option value="">
                        Select gender
                      </option>
                      <option value="Male">
                        Male
                      </option>
                      <option value="Female">
                        Female
                      </option>
                      <option value="Other">
                        Other
                      </option>
                    </select>
                  </div>

                  <Field
                    label="Phone"
                    value={profileForm.phone}
                    placeholder="Phone number"
                    onChange={(value) =>
                      setProfileForm(
                        (current) => ({
                          ...current,
                          phone: value,
                        })
                      )
                    }
                  />

                  <div className="field full-field">
                    <label>
                      Medical history
                    </label>

                    <textarea
                      rows="5"
                      value={
                        profileForm.medical_history
                      }
                      placeholder="Add any relevant medical history"
                      onChange={(e) =>
                        setProfileForm(
                          (current) => ({
                            ...current,
                            medical_history:
                              e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                </div>

                <div className="profile-actions">

                  <button
                    className="gradient-button"
                    type="submit"
                    disabled={profileLoading}
                  >
                    {profileLoading
                      ? "Saving..."
                      : profile
                      ? "Update Profile →"
                      : "Create Profile →"}
                  </button>

                  {profile && (
                    <button
                      className="small-danger"
                      type="button"
                      onClick={deleteProfile}
                    >
                      Delete Profile
                    </button>
                  )}
                </div>

                {profileMessage && (
                  <div className="success-message">
                    {profileMessage}
                  </div>
                )}
              </form>
            </div>
          )}
        </section>

        {/* CLINIC LOCATOR */}

        <section className="locator-panel">

          <div className="locator-visual">
            <div className="map-grid" />
            <div className="map-pulse">
              ⌖
            </div>

            <div className="map-float">
              NEARBY CARE
            </div>
          </div>

          <div className="locator-content">
            <span className="section-eyebrow">
              PATIENT SUPPORT
            </span>

            <h2>
              Find a dermatologist
              near you
            </h2>

            <p>
              Use your current location to
              search nearby dermatologists
              in Google Maps.
            </p>

            <button
              className="gradient-button"
              onClick={findNearbyClinics}
              disabled={locationLoading}
            >
              {locationLoading
                ? "Finding clinics..."
                : "📍 Find Nearby Dermatologists"}
            </button>

            {locationMessage && (
              <div className="location-note">
                {locationMessage}
              </div>
            )}
          </div>
        </section>

        {/* ASSISTANT */}

        <section
          id="assistant"
          className="assistant-panel"
        >

          <div className="assistant-header">

            <div className="assistant-title">

              <div className="assistant-icon">
                ✦
              </div>

              <div>
                <span className="section-eyebrow">
                  AI ASSISTANT
                </span>

                <h2>
                  Talk to MedAI
                </h2>
              </div>

            </div>

            {result && (
              <div className="active-result-pill">
                Current scan:{" "}
                <strong>
                  {diseaseFor(
                    result.prediction
                  ).name}
                </strong>
              </div>
            )}
          </div>

          <p className="assistant-subtitle">
            Ask about your current scan,
            confidence score, general skin care,
            or when to see a dermatologist.
          </p>

          <div className="quick-prompts">
            <button
              onClick={() =>
                quickChat(
                  "What does my prediction mean?"
                )
              }
            >
              Explain my prediction
            </button>

            <button
              onClick={() =>
                quickChat(
                  "What is my confidence?"
                )
              }
            >
              Explain confidence
            </button>

            <button
              onClick={() =>
                quickChat(
                  "Should I see a dermatologist?"
                )
              }
            >
              Should I see a dermatologist?
            </button>
          </div>

          <form
            className="chat-form"
            onSubmit={sendChat}
          >
            <input
              value={chatMessage}
              onChange={(e) =>
                setChatMessage(
                  e.target.value
                )
              }
              placeholder="Ask MedAI something..."
            />

            <button
              className="gradient-button"
              disabled={chatLoading}
            >
              {chatLoading
                ? "Thinking..."
                : "Send →"}
            </button>
          </form>

          {chatResponse && (
            <div className="chat-response">
              <div className="assistant-response-icon">
                ✦
              </div>

              <div>
                <span>
                  MedAI Assistant
                </span>

                <p>
                  {chatResponse}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="footer">
          <MedAILogo />

          <div>
            <strong>MedAI</strong>
            <span>
              AI-powered skin disease
              detection & patient engagement
            </span>
          </div>

          <p>
            Informational AI support only.
            Always consult a qualified
            medical professional for diagnosis
            and treatment.
          </p>
        </footer>
      </main>
    </div>
  );
}

// ============================================================
// COMPONENTS
// ============================================================

function MedAILogo({ large = false }) {
  return (
    <div
      className={
        large
          ? "medai-logo medai-logo-large"
          : "medai-logo"
      }
      aria-label="MedAI"
    >
      <div className="logo-symbol">
        <span className="logo-m">M</span>
        <span className="logo-cross">+</span>
        <span className="logo-node node-one" />
        <span className="logo-node node-two" />
        <span className="logo-node node-three" />
      </div>

      {large && (
        <div className="logo-word">
          <strong>MedAI</strong>
          <span>
            SKIN HEALTH INTELLIGENCE
          </span>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  max,
}) {
  return (
    <div className="field">
      <label>{label}</label>

      <input
        type={type}
        value={value}
        min={min}
        max={max}
        placeholder={placeholder}
        onChange={(e) =>
          onChange(e.target.value)
        }
      />
    </div>
  );
}

function PanelHeading({
  eyebrow,
  title,
  subtitle,
  noMargin = false,
}) {
  return (
    <div
      className={
        noMargin
          ? "panel-heading no-margin"
          : "panel-heading"
      }
    >
      <span className="section-eyebrow">
        {eyebrow}
      </span>

      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  meta,
  wide = false,
}) {
  return (
    <div
      className={
        wide
          ? "stat-card stat-card-wide"
          : "stat-card"
      }
    >
      <div className="stat-icon">
        {icon}
      </div>

      <div className="stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{meta}</small>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

// ============================================================
// CSS
// ============================================================

const css = `
:root {
  --bg: #040911;
  --panel: rgba(11, 20, 34, 0.84);
  --panel-2: rgba(14, 26, 44, 0.72);
  --border: rgba(133, 184, 220, 0.12);
  --text: #edf7ff;
  --muted: #8195a6;
  --muted-2: #53697a;
  --cyan: #48dff1;
  --teal: #27e0b0;
  --violet: #8d79ff;
  --rose: #ff6f9a;
  --shadow: 0 25px 80px rgba(0,0,0,0.32);
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family:
    Inter,
    ui-sans-serif,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
}

button,
input,
textarea,
select {
  font: inherit;
}

button,
a {
  -webkit-tap-highlight-color: transparent;
}

a {
  color: inherit;
  text-decoration: none;
}

/* =========================
   LOGO
========================= */

.medai-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.logo-symbol {
  width: 42px;
  height: 42px;
  position: relative;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 30% 20%, rgba(72,223,241,.28), transparent 42%),
    linear-gradient(145deg, #0e3442, #0a1527);
  border: 1px solid rgba(72,223,241,.24);
  box-shadow:
    inset 0 0 20px rgba(72,223,241,.08),
    0 10px 28px rgba(72,223,241,.08);
  overflow: hidden;
}

.logo-symbol::after {
  content: "";
  position: absolute;
  inset: 6px;
  border: 1px solid rgba(39,224,176,.18);
  border-radius: 10px;
}

.logo-m {
  position: relative;
  z-index: 3;
  font-weight: 900;
  font-size: 19px;
  letter-spacing: -2px;
  background: linear-gradient(135deg, #9bffff, #27e0b0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.logo-cross {
  position: absolute;
  z-index: 4;
  right: 5px;
  bottom: 4px;
  color: #8d79ff;
  font-size: 11px;
  font-weight: 900;
}

.logo-node {
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #48dff1;
  box-shadow: 0 0 10px #48dff1;
  z-index: 4;
}

.node-one { top: 7px; left: 8px; }
.node-two { top: 11px; right: 8px; background:#27e0b0; box-shadow:0 0 10px #27e0b0; }
.node-three { bottom: 8px; left: 10px; background:#8d79ff; box-shadow:0 0 10px #8d79ff; }

.medai-logo-large {
  gap: 14px;
}

.medai-logo-large .logo-symbol {
  width: 58px;
  height: 58px;
  border-radius: 18px;
}

.medai-logo-large .logo-m {
  font-size: 26px;
}

.logo-word {
  display: flex;
  flex-direction: column;
}

.logo-word strong {
  font-size: 22px;
  letter-spacing: -0.6px;
}

.logo-word span {
  margin-top: 2px;
  color: #668295;
  font-size: 9px;
  letter-spacing: 1.3px;
}

/* =========================
   AUTH
========================= */

.auth-shell {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 28px;
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 20% 10%, rgba(39,224,176,.13), transparent 28%),
    radial-gradient(circle at 85% 85%, rgba(141,121,255,.15), transparent 30%),
    #040911;
}

.auth-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  pointer-events: none;
}

.auth-orb-one {
  width: 340px;
  height: 340px;
  background: rgba(72,223,241,.10);
  top: -160px;
  left: -100px;
}

.auth-orb-two {
  width: 420px;
  height: 420px;
  background: rgba(141,121,255,.10);
  right: -160px;
  bottom: -180px;
}

.auth-card {
  position: relative;
  z-index: 2;
  width: min(100%, 480px);
  padding: 34px;
  border-radius: 26px;
  border: 1px solid rgba(112,166,205,.15);
  background: linear-gradient(145deg, rgba(14,27,46,.90), rgba(6,14,26,.90));
  box-shadow: var(--shadow);
  backdrop-filter: blur(22px);
}

.auth-copy {
  margin-top: 24px;
  margin-bottom: 24px;
}

.auth-copy h1 {
  margin: 8px 0;
  font-size: 34px;
  letter-spacing: -1.2px;
}

.auth-copy p {
  margin: 0;
  color: var(--muted);
  line-height: 1.7;
}

.eyebrow,
.section-eyebrow,
.label-caps {
  color: #55d9dd;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field label {
  color: #9fb4c4;
  font-size: 12px;
}

.field input,
.field textarea,
.field select,
.chat-form input {
  width: 100%;
  padding: 13px 14px;
  border-radius: 11px;
  border: 1px solid rgba(131,173,200,.15);
  background: rgba(4,13,24,.78);
  color: #edf7ff;
  outline: none;
  transition: .2s ease;
}

.field input:focus,
.field textarea:focus,
.field select:focus,
.chat-form input:focus {
  border-color: rgba(72,223,241,.45);
  box-shadow: 0 0 0 3px rgba(72,223,241,.07);
}

.field textarea {
  resize: vertical;
}

.full {
  width: 100%;
  justify-content: center;
}

.gradient-button,
.outline-button,
.ghost-button,
.small-outline,
.small-danger,
.text-button,
.icon-button,
.disabled-button {
  border: 0;
  cursor: pointer;
  transition:
    transform .2s ease,
    box-shadow .2s ease,
    background .2s ease,
    border-color .2s ease;
}

.gradient-button {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  justify-content: center;
  padding: 12px 18px;
  border-radius: 11px;
  color: #031018;
  font-weight: 800;
  background: linear-gradient(135deg, #27e0b0, #48dff1);
  box-shadow: 0 12px 35px rgba(39,224,176,.10);
}

.gradient-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 38px rgba(39,224,176,.16);
}

.outline-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 11px 17px;
  border-radius: 11px;
  color: #b9d1df;
  background: rgba(6,17,30,.65);
  border: 1px solid rgba(128,174,205,.18);
}

.outline-button:hover {
  border-color: rgba(72,223,241,.38);
  color: #eefdff;
}

.ghost-button {
  padding: 9px 13px;
  border-radius: 10px;
  color: #a8becc;
  background: rgba(5,15,26,.55);
  border: 1px solid rgba(116,160,190,.14);
}

.ghost-button:hover {
  color: #effbff;
  border-color: rgba(72,223,241,.27);
}

.text-button {
  background: transparent;
  color: #8499aa;
  padding: 7px;
}

.text-button.accent {
  color: #4ae1c8;
  font-weight: 700;
}

.text-button:hover {
  color: #8ef8e5;
}

.auth-switch {
  display: flex;
  justify-content: center;
  gap: 7px;
  color: #667e8f;
  font-size: 13px;
  margin-top: 4px;
}

.auth-message,
.success-message,
.error-message,
.location-note {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.6;
}

.auth-message,
.success-message,
.location-note {
  background: rgba(39,224,176,.06);
  border: 1px solid rgba(39,224,176,.11);
  color: #73e4c8;
}

.error-message {
  background: rgba(255,111,154,.06);
  border: 1px solid rgba(255,111,154,.12);
  color: #ff9fb9;
}

.auth-footnote {
  margin-top: 22px;
  color: #4e6576;
  text-align: center;
  font-size: 10px;
  line-height: 1.6;
}

/* =========================
   APP SHELL
========================= */

.app-shell {
  min-height: 100vh;
  background:
    radial-gradient(circle at 10% 0%, rgba(72,223,241,.06), transparent 25%),
    radial-gradient(circle at 95% 30%, rgba(141,121,255,.06), transparent 25%),
    linear-gradient(180deg, #040911 0%, #06101a 50%, #040911 100%);
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  height: 76px;
  padding: 0 5vw;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  border-bottom: 1px solid rgba(126,168,197,.09);
  background: rgba(4,10,18,.72);
  backdrop-filter: blur(18px);
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 220px;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.brand-copy strong {
  font-size: 17px;
}

.brand-copy span {
  color: #60788a;
  font-size: 9px;
  letter-spacing: 1.2px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-links a {
  color: #708999;
  font-size: 12px;
  transition: .2s ease;
}

.nav-links a:hover {
  color: #e9f9ff;
}

.page-container {
  width: min(1180px, 90%);
  margin: 0 auto;
  padding: 48px 0 30px;
}

/* =========================
   HERO
========================= */

.hero-section {
  display: grid;
  grid-template-columns: 1.25fr .75fr;
  gap: 40px;
  align-items: center;
  min-height: 415px;
  padding: 40px 0 36px;
}

.hero-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #78e9d0;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.4px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid rgba(39,224,176,.16);
  background: rgba(39,224,176,.05);
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #27e0b0;
  box-shadow: 0 0 12px #27e0b0;
}

.hero-content h1 {
  font-size: clamp(42px, 6vw, 72px);
  line-height: .98;
  letter-spacing: -3.2px;
  margin: 18px 0;
  max-width: 760px;
}

.hero-content h1 span {
  background: linear-gradient(90deg, #42dfff, #27e0b0 56%, #9d86ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-content p {
  max-width: 650px;
  color: #7e94a4;
  font-size: 15px;
  line-height: 1.8;
}

.hero-actions {
  display: flex;
  gap: 10px;
  margin-top: 24px;
  flex-wrap: wrap;
}

.hero-visual {
  min-height: 390px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-glow {
  position: absolute;
  width: 240px;
  height: 240px;
  border-radius: 50%;
  background:
    radial-gradient(circle, rgba(72,223,241,.15), rgba(141,121,255,.06), transparent 70%);
  filter: blur(20px);
}

.hero-orbit {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(72,223,241,.11);
}

.orbit-one {
  width: 330px;
  height: 330px;
}

.orbit-two {
  width: 240px;
  height: 240px;
  border-color: rgba(141,121,255,.15);
}

.hero-logo-card {
  position: relative;
  z-index: 2;
  width: 230px;
  padding: 26px;
  border-radius: 28px;
  border: 1px solid rgba(114,172,209,.15);
  background:
    linear-gradient(145deg, rgba(16,31,51,.88), rgba(5,14,26,.88));
  box-shadow: 0 30px 90px rgba(0,0,0,.38);
}

.hero-logo-card .medai-logo {
  align-items: flex-start;
}

.hero-logo-text {
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.hero-logo-text span {
  color: #55d9dd;
  font-size: 9px;
  letter-spacing: 1.4px;
  font-weight: 800;
}

.hero-logo-text strong {
  font-size: 15px;
}

.floating-chip {
  position: absolute;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 999px;
  background: rgba(7,16,28,.82);
  border: 1px solid rgba(122,174,205,.13);
  color: #a8bdcb;
  font-size: 10px;
  box-shadow: 0 12px 40px rgba(0,0,0,.24);
  backdrop-filter: blur(12px);
}

.chip-icon {
  color: #52dce8;
}

.chip-one { top: 18px; right: 2px; }
.chip-two { bottom: 80px; left: -15px; }
.chip-three { bottom: 18px; right: 24px; }

/* =========================
   SUMMARY
========================= */

.summary-grid {
  display: grid;
  grid-template-columns: .9fr 1.4fr .9fr;
  gap: 13px;
  margin-bottom: 28px;
}

.stat-card {
  min-height: 112px;
  padding: 18px;
  border-radius: 18px;
  border: 1px solid rgba(124,170,199,.10);
  background:
    linear-gradient(145deg, rgba(12,24,40,.78), rgba(7,16,28,.74));
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.stat-card-wide {
  background:
    linear-gradient(145deg, rgba(12,35,43,.82), rgba(7,22,31,.82));
  border-color: rgba(39,224,176,.10);
}

.stat-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(72,223,241,.06);
  color: #54dfea;
  border: 1px solid rgba(72,223,241,.10);
}

.stat-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-copy span {
  color: #627a8b;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat-copy strong {
  font-size: 20px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-copy small {
  color: #607888;
  font-size: 10px;
}

/* =========================
   SECTIONS
========================= */

.panel-section,
.report-panel,
.details-panel,
.assistant-panel {
  margin-bottom: 24px;
  padding: 28px;
  border-radius: 22px;
  border: 1px solid rgba(120,164,195,.10);
  background:
    linear-gradient(145deg, rgba(11,23,39,.82), rgba(7,15,26,.82));
  box-shadow: 0 20px 60px rgba(0,0,0,.14);
}

.panel-heading {
  margin-bottom: 22px;
}

.panel-heading.no-margin {
  margin-bottom: 0;
}

.panel-heading h2,
.report-header h2,
.locator-content h2,
.assistant-header h2 {
  margin: 6px 0;
  font-size: 25px;
  letter-spacing: -.8px;
}

.panel-heading p,
.report-header p,
.assistant-subtitle,
.locator-content p {
  margin: 0;
  color: #73899a;
  font-size: 13px;
  line-height: 1.7;
}

.section-heading-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 22px;
}

/* =========================
   SCAN
========================= */

.scan-layout {
  display: grid;
  grid-template-columns: 1.5fr .75fr;
  gap: 16px;
}

.upload-panel {
  padding: 18px;
  border-radius: 18px;
  background: rgba(5,15,27,.48);
  border: 1px dashed rgba(72,223,241,.18);
}

.dropzone {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.drop-icon {
  width: 66px;
  height: 66px;
  border-radius: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #50dce8;
  background: rgba(72,223,241,.06);
  border: 1px solid rgba(72,223,241,.10);
  font-size: 30px;
  margin-bottom: 16px;
}

.dropzone h3 {
  margin: 0 0 5px;
  font-size: 18px;
}

.dropzone p {
  margin: 0;
  color: #6f8798;
  font-size: 13px;
}

.dropzone span {
  margin-top: 12px;
  color: #4c6373;
  font-size: 10px;
}

.preview-frame {
  position: relative;
  min-height: 300px;
  border-radius: 15px;
  overflow: hidden;
  background: #03090f;
}

.preview-frame img {
  display: block;
  width: 100%;
  height: 300px;
  object-fit: contain;
}

.preview-badge {
  position: absolute;
  left: 12px;
  bottom: 12px;
  padding: 7px 9px;
  border-radius: 8px;
  background: rgba(4,12,22,.78);
  border: 1px solid rgba(39,224,176,.16);
  color: #7ce7ce;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.upload-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
}

.upload-label {
  cursor: pointer;
}

.file-pill {
  width: fit-content;
  max-width: 100%;
  margin: 14px auto 0;
  padding: 8px 11px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #7f95a4;
  font-size: 11px;
  background: rgba(72,223,241,.04);
  border: 1px solid rgba(72,223,241,.08);
  border-radius: 999px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-pill > span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #27e0b0;
  box-shadow: 0 0 10px #27e0b0;
}

.scan-side-card {
  padding: 24px;
  border-radius: 18px;
  background:
    radial-gradient(circle at top right, rgba(141,121,255,.10), transparent 40%),
    rgba(9,20,35,.68);
  border: 1px solid rgba(141,121,255,.10);
}

.mini-card-icon {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(141,121,255,.10);
  color: #a996ff;
  margin-bottom: 16px;
}

.scan-side-card h3 {
  font-size: 20px;
  margin: 0 0 8px;
}

.scan-side-card p {
  color: #6f8494;
  font-size: 12px;
  line-height: 1.7;
}

.mini-list {
  display: grid;
  gap: 9px;
  margin-top: 20px;
}

.mini-list div {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #90a6b4;
  font-size: 11px;
}

.mini-list span {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  color: #8be9da;
  background: rgba(39,224,176,.07);
  border: 1px solid rgba(39,224,176,.10);
  font-size: 8px;
}

/* =========================
   REPORT
========================= */

.report-panel {
  background:
    radial-gradient(circle at 100% 0%, rgba(39,224,176,.08), transparent 30%),
    radial-gradient(circle at 0% 100%, rgba(72,223,241,.06), transparent 30%),
    linear-gradient(145deg, rgba(10,33,40,.92), rgba(7,19,30,.92));
  border-color: rgba(39,224,176,.14);
}

.report-header {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: flex-start;
  padding-bottom: 22px;
  border-bottom: 1px solid rgba(112,164,192,.09);
}

.success-mark {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #76efd1;
  background: rgba(39,224,176,.08);
  border: 1px solid rgba(39,224,176,.13);
}

.report-main {
  display: grid;
  grid-template-columns: 1.35fr .8fr;
  gap: 15px;
  margin-top: 20px;
}

.diagnosis-block,
.confidence-panel {
  padding: 22px;
  border-radius: 17px;
  background: rgba(4,15,26,.45);
  border: 1px solid rgba(118,167,195,.08);
}

.diagnosis-block h3 {
  margin: 8px 0 10px;
  font-size: 31px;
  letter-spacing: -1px;
}

.code-tag {
  display: inline-flex;
  padding: 6px 9px;
  border-radius: 8px;
  color: #6edce7;
  background: rgba(72,223,241,.06);
  font-size: 10px;
  font-weight: 700;
}

.diagnosis-copy {
  color: #708897;
  font-size: 13px;
  line-height: 1.75;
  margin-bottom: 0;
}

.confidence-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.confidence-ring {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.confidence-inner {
  width: 116px;
  height: 116px;
  border-radius: 50%;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2px;
  background: #081523;
  box-shadow: inset 0 0 30px rgba(72,223,241,.06);
}

.confidence-inner strong {
  font-size: 30px;
  line-height: 116px;
}

.confidence-inner span {
  color: #6b8494;
  font-size: 12px;
}

.confidence-level {
  color: #9aeadd;
  font-size: 13px;
  margin-top: 6px;
}

.confidence-panel p {
  color: #657b8b;
  font-size: 10px;
  line-height: 1.6;
  max-width: 240px;
}

.report-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-top: 15px;
}

.report-info-card {
  display: flex;
  gap: 13px;
  padding: 19px;
  border-radius: 15px;
  background: rgba(5,17,28,.45);
  border: 1px solid rgba(120,168,196,.08);
}

.report-icon {
  width: 31px;
  height: 31px;
  min-width: 31px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(72,223,241,.08);
  color: #60dfec;
  font-weight: 800;
}

.report-icon.violet {
  background: rgba(141,121,255,.09);
  color: #a997ff;
}

.report-info-card p {
  margin: 8px 0 0;
  color: #778e9d;
  font-size: 12px;
  line-height: 1.7;
}

.report-meta {
  margin-top: 15px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.report-meta > div {
  padding: 14px;
  border-radius: 12px;
  background: rgba(4,14,24,.38);
  border: 1px solid rgba(120,168,196,.07);
}

.report-meta span {
  display: block;
  color: #536a79;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 6px;
}

.report-meta strong {
  font-size: 12px;
  color: #c7d8e2;
  word-break: break-word;
}

.medical-banner {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-top: 15px;
  padding: 14px;
  border-radius: 11px;
  background: rgba(255,183,90,.05);
  border: 1px solid rgba(255,183,90,.09);
}

.medical-banner span {
  color: #f0c47f;
}

.medical-banner p {
  margin: 0;
  color: #9c8e76;
  font-size: 11px;
  line-height: 1.6;
}

/* =========================
   HISTORY
========================= */

.history-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.history-card {
  padding: 18px;
  border-radius: 16px;
  background: rgba(6,16,28,.56);
  border: 1px solid rgba(116,162,191,.08);
}

.history-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.history-number {
  color: #44d6be;
  font-size: 10px;
  font-weight: 900;
}

.history-code {
  padding: 5px 8px;
  border-radius: 7px;
  color: #668396;
  background: rgba(111,149,175,.06);
  font-size: 9px;
  text-transform: uppercase;
}

.history-card h3 {
  margin: 12px 0 14px;
  font-size: 17px;
}

.history-confidence > div:first-child {
  display: flex;
  justify-content: space-between;
  color: #637a89;
  font-size: 10px;
  margin-bottom: 8px;
}

.history-confidence strong {
  color: #9bded5;
}

.bar {
  height: 6px;
  border-radius: 999px;
  background: rgba(255,255,255,.06);
  overflow: hidden;
}

.bar span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #27e0b0, #48dff1);
  border-radius: inherit;
}

.history-date {
  margin: 11px 0 0;
  color: #506676;
  font-size: 9px;
}

.history-actions {
  display: flex;
  gap: 7px;
  margin-top: 14px;
}

.small-outline,
.small-danger {
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 700;
}

.small-outline {
  color: #6bcfea;
  background: rgba(72,223,241,.04);
  border: 1px solid rgba(72,223,241,.12);
}

.small-danger {
  color: #ef91a8;
  background: rgba(255,111,154,.04);
  border: 1px solid rgba(255,111,154,.11);
}

.empty-panel {
  min-height: 280px;
  padding: 50px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #607887;
  border: 1px dashed rgba(120,166,193,.10);
  border-radius: 16px;
  background: rgba(3,11,19,.26);
}

.empty-symbol {
  width: 58px;
  height: 58px;
  border-radius: 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #60d5de;
  background: rgba(72,223,241,.05);
  border: 1px solid rgba(72,223,241,.08);
  font-size: 28px;
  margin-bottom: 13px;
}

.empty-panel h3 {
  color: #d9ebf4;
  margin: 0 0 6px;
}

.empty-panel p {
  max-width: 340px;
  margin: 0 0 17px;
  font-size: 12px;
}

/* =========================
   DETAILS
========================= */

.details-panel {
  background:
    linear-gradient(145deg, rgba(10,27,43,.88), rgba(7,17,29,.88));
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 11px;
}

.detail-item {
  padding: 15px;
  border-radius: 12px;
  background: rgba(4,14,24,.42);
  border: 1px solid rgba(117,165,192,.07);
}

.detail-item span {
  color: #526a7a;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.detail-item strong {
  display: block;
  margin-top: 7px;
  color: #cfdee6;
  font-size: 12px;
  word-break: break-word;
}

.icon-button {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: rgba(5,15,26,.72);
  border: 1px solid rgba(120,164,191,.10);
  color: #8ca3b3;
  font-size: 20px;
}

/* =========================
   PROFILE
========================= */

.profile-layout {
  display: grid;
  grid-template-columns: .65fr 1.35fr;
  gap: 15px;
}

.profile-side {
  padding: 22px;
  border-radius: 18px;
  background:
    radial-gradient(circle at top, rgba(141,121,255,.11), transparent 50%),
    rgba(8,18,31,.55);
  border: 1px solid rgba(141,121,255,.10);
}

.profile-avatar {
  width: 57px;
  height: 57px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c3b8ff;
  background: rgba(141,121,255,.10);
  border: 1px solid rgba(141,121,255,.14);
  font-size: 24px;
  margin-bottom: 16px;
}

.profile-side h3 {
  margin: 0 0 7px;
}

.profile-side p {
  margin: 0;
  color: #718695;
  font-size: 12px;
  line-height: 1.7;
}

.profile-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 20px;
  color: #8ba0ae;
  font-size: 10px;
}

.profile-status span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #27e0b0;
  box-shadow: 0 0 10px #27e0b0;
}

.profile-form {
  padding: 22px;
  border-radius: 18px;
  background: rgba(5,15,26,.52);
  border: 1px solid rgba(118,165,193,.08);
}

.profile-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
}

.full-field {
  grid-column: 1 / -1;
}

.profile-actions {
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
  margin-top: 15px;
}

/* =========================
   LOCATOR
========================= */

.locator-panel {
  display: grid;
  grid-template-columns: .9fr 1.1fr;
  gap: 20px;
  margin-bottom: 24px;
  padding: 20px;
  border-radius: 22px;
  border: 1px solid rgba(72,223,241,.10);
  background:
    linear-gradient(145deg, rgba(8,29,38,.82), rgba(6,18,29,.82));
}

.locator-visual {
  min-height: 245px;
  position: relative;
  overflow: hidden;
  border-radius: 17px;
  background:
    linear-gradient(rgba(72,223,241,.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(72,223,241,.025) 1px, transparent 1px),
    #06131f;
  background-size: 24px 24px;
  border: 1px solid rgba(72,223,241,.08);
}

.map-grid {
  position: absolute;
  inset: 0;
  opacity: .6;
  background:
    radial-gradient(circle at 30% 35%, rgba(39,224,176,.16), transparent 18%),
    radial-gradient(circle at 70% 60%, rgba(72,223,241,.14), transparent 18%),
    radial-gradient(circle at 50% 40%, rgba(141,121,255,.10), transparent 15%);
}

.map-pulse {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 58px;
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #05131b;
  background: linear-gradient(135deg, #27e0b0, #48dff1);
  box-shadow:
    0 0 0 10px rgba(39,224,176,.06),
    0 0 0 22px rgba(39,224,176,.025),
    0 20px 60px rgba(39,224,176,.18);
}

.map-float {
  position: absolute;
  left: 18px;
  bottom: 16px;
  padding: 7px 9px;
  border-radius: 8px;
  background: rgba(5,15,25,.76);
  border: 1px solid rgba(127,174,200,.10);
  color: #6b8798;
  font-size: 9px;
  letter-spacing: 1px;
}

.locator-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 18px 14px;
}

.locator-content h2 {
  max-width: 380px;
  font-size: 30px;
}

.locator-content p {
  max-width: 460px;
  margin-bottom: 17px;
}

.locator-content .gradient-button {
  width: fit-content;
}

/* =========================
   ASSISTANT
========================= */

.assistant-panel {
  background:
    radial-gradient(circle at 100% 0%, rgba(141,121,255,.10), transparent 34%),
    linear-gradient(145deg, rgba(16,26,48,.86), rgba(7,15,27,.86));
  border-color: rgba(141,121,255,.12);
}

.assistant-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.assistant-title {
  display: flex;
  align-items: center;
  gap: 13px;
}

.assistant-title h2 {
  margin-bottom: 0;
}

.assistant-icon {
  width: 43px;
  height: 43px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #655dff, #9b78ff);
  box-shadow: 0 12px 34px rgba(110,87,255,.18);
}

.active-result-pill {
  padding: 8px 10px;
  border-radius: 999px;
  background: rgba(141,121,255,.06);
  border: 1px solid rgba(141,121,255,.10);
  color: #8c88b6;
  font-size: 10px;
}

.quick-prompts {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 17px 0;
}

.quick-prompts button {
  padding: 7px 10px;
  border-radius: 999px;
  border: 1px solid rgba(141,121,255,.12);
  background: rgba(141,121,255,.04);
  color: #a39ccf;
  cursor: pointer;
  font-size: 10px;
}

.quick-prompts button:hover {
  background: rgba(141,121,255,.08);
}

.chat-form {
  display: flex;
  gap: 8px;
}

.chat-form input {
  flex: 1;
}

.chat-form .gradient-button {
  min-width: 102px;
}

.chat-response {
  display: flex;
  gap: 12px;
  margin-top: 15px;
  padding: 16px;
  border-radius: 14px;
  background: rgba(4,13,24,.56);
  border: 1px solid rgba(141,121,255,.10);
}

.assistant-response-icon {
  width: 31px;
  height: 31px;
  min-width: 31px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(141,121,255,.09);
  color: #b29dff;
}

.chat-response span {
  color: #b5aaff;
  font-size: 11px;
  font-weight: 700;
}

.chat-response p {
  margin: 5px 0 0;
  color: #9aa9b4;
  font-size: 12px;
  line-height: 1.7;
}

/* =========================
   FOOTER
========================= */

.footer {
  padding: 26px 0 40px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-top: 1px solid rgba(111,159,187,.08);
  color: #627887;
}

.footer strong {
  display: block;
  color: #d6e8ef;
  margin-bottom: 2px;
}

.footer div > span {
  font-size: 10px;
}

.footer p {
  margin-left: auto;
  max-width: 390px;
  text-align: right;
  color: #4e6371;
  font-size: 9px;
  line-height: 1.5;
}

/* =========================
   DISABLED
========================= */

.disabled-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 18px;
  border-radius: 11px;
  color: #7b919f;
  background: #233944;
  cursor: not-allowed;
}


/* =========================
   AMBIENT / STATUS
========================= */

.app-shell {
  position: relative;
  overflow-x: hidden;
}

.ambient {
  position: fixed;
  width: 360px;
  height: 360px;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(100px);
  opacity: .10;
  z-index: 0;
  animation: floatAmbient 13s ease-in-out infinite;
}

.ambient-one {
  top: 110px;
  left: -150px;
  background: #27e0b0;
}

.ambient-two {
  right: -160px;
  top: 520px;
  background: #8d79ff;
  animation-delay: -5s;
}

.noise-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  opacity: .055;
  background-image:
    radial-gradient(rgba(255,255,255,.8) .5px, transparent .5px);
  background-size: 7px 7px;
  mix-blend-mode: soft-light;
}

.topbar,
.page-container {
  position: relative;
  z-index: 1;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 9px;
}

.system-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border-radius: 999px;
  color: #8fc4bb;
  background: rgba(39,224,176,.035);
  border: 1px solid rgba(39,224,176,.10);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: .7px;
  text-transform: uppercase;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #27e0b0;
  box-shadow: 0 0 10px #27e0b0;
  animation: pulseStatus 2s ease-in-out infinite;
}

.result-status-row {
  margin: 12px 0 2px;
}

.severity-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 9px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: .6px;
  text-transform: uppercase;
}

.severity-stable {
  color: #86e5d2;
  background: rgba(39,224,176,.06);
  border: 1px solid rgba(39,224,176,.11);
}

.severity-alert {
  color: #ffb2c6;
  background: rgba(255,111,154,.06);
  border: 1px solid rgba(255,111,154,.12);
}

.next-step-copy {
  margin-bottom: 12px !important;
}

.next-step-callout {
  margin-top: 10px;
  padding: 10px 11px;
  border-radius: 10px;
  background: rgba(39,224,176,.035);
  border: 1px solid rgba(39,224,176,.08);
}

.next-step-callout span {
  display: block;
  color: #5f857d;
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 1px;
}

.next-step-callout strong {
  display: block;
  margin-top: 4px;
  color: #a4d8cf;
  font-size: 10px;
  line-height: 1.4;
}

@keyframes pulseStatus {
  0%, 100% { transform: scale(1); opacity: .8; }
  50% { transform: scale(1.3); opacity: 1; }
}

@keyframes floatAmbient {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, 28px, 0); }
}

/* =========================
   RESPONSIVE
========================= */

@media (max-width: 1050px) {
  .nav-links {
    display: none;
  }

  .hero-section {
    grid-template-columns: 1fr;
  }

  .hero-visual {
    min-height: 330px;
  }

  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat-card-wide {
    grid-column: 1 / -1;
  }

  .scan-layout,
  .locator-panel,
  .profile-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .topbar {
    padding: 0 4%;
  }

  .system-status {
    display: none;
  }

  .brand-copy span {
    display: none;
  }

  .page-container {
    width: 92%;
    padding-top: 32px;
  }

  .hero-section {
    padding-top: 20px;
    min-height: auto;
  }

  .hero-content h1 {
    font-size: 44px;
    letter-spacing: -2px;
  }

  .hero-visual {
    min-height: 270px;
  }

  .hero-logo-card {
    width: 200px;
  }

  .floating-chip {
    font-size: 9px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .stat-card-wide {
    grid-column: auto;
  }

  .panel-section,
  .report-panel,
  .details-panel,
  .assistant-panel {
    padding: 20px;
  }

  .report-main,
  .report-grid,
  .report-meta,
  .history-grid,
  .details-grid,
  .profile-form-grid {
    grid-template-columns: 1fr;
  }

  .section-heading-row {
    align-items: stretch;
    flex-direction: column;
  }

  .history-actions {
    flex-wrap: wrap;
  }

  .chat-form {
    flex-direction: column;
  }

  .chat-form .gradient-button {
    width: 100%;
  }

  .footer {
    flex-direction: column;
    align-items: flex-start;
  }

  .footer p {
    margin-left: 0;
    text-align: left;
  }
}

@media (max-width: 520px) {
  .auth-card {
    padding: 25px;
  }

  .hero-content h1 {
    font-size: 38px;
  }

  .hero-actions {
    flex-direction: column;
  }

  .hero-actions a {
    width: 100%;
  }

  .hero-visual {
    min-height: 230px;
  }

  .orbit-one {
    width: 260px;
    height: 260px;
  }

  .orbit-two {
    width: 190px;
    height: 190px;
  }

  .chip-one {
    right: 0;
  }

  .chip-two {
    left: 0;
  }

  .chip-three {
    right: 0;
  }

  .report-header {
    align-items: center;
  }

  .report-header h2 {
    font-size: 22px;
  }

  .diagnosis-block h3 {
    font-size: 26px;
  }
}
`;

export default App;