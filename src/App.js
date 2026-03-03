import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";

const API = "https://medidispenser-backend.onrender.com";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [isRegistering, setIsRegistering] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [deviceName, setDeviceName] = useState("");
  const [devices, setDevices] = useState([]);

  const [medicineName, setMedicineName] = useState("");
  const [medicineCount, setMedicineCount] = useState("");

  const [morning, setMorning] = useState(false);
  const [afternoon, setAfternoon] = useState(false);
  const [night, setNight] = useState(false);

  /* ================= AUTH ================= */

  const register = async () => {
    try {
      await axios.post(`${API}/api/auth/register`, {
        name,
        email,
        password,
      });
      alert("Registered ✅");
      setIsRegistering(false);
    } catch {
      alert("Registration failed ❌");
    }
  };

  const login = async () => {
    try {
      const res = await axios.post(`${API}/api/auth/login`, {
        email,
        password,
      });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
    } catch {
      alert("Login failed ❌");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setDevices([]);
  };

  /* ================= FETCH DEVICES ================= */

  const fetchDevices = useCallback(async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API}/api/device/user`, {
        headers: { Authorization: token },
      });
      setDevices(res.data);
    } catch {
      logout();
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchDevices();
  }, [token, fetchDevices]);

  /* ================= CREATE DEVICE ================= */

  const createDevice = async () => {
    if (!deviceName) return alert("Enter device name");

    await axios.post(
      `${API}/api/device/create`,
      { deviceName },
      { headers: { Authorization: token } }
    );

    setDeviceName("");
    fetchDevices();
  };

  /* ================= ADD MEDICINE ================= */

  const addMedicine = async (deviceId) => {
    if (!medicineName || !medicineCount)
      return alert("Enter medicine details");

    await axios.post(
      `${API}/api/device/add-medicine/${deviceId}`,
      {
        name: medicineName,
        count: Number(medicineCount),
        schedule: { morning, afternoon, night },
      },
      { headers: { Authorization: token } }
    );

    setMedicineName("");
    setMedicineCount("");
    setMorning(false);
    setAfternoon(false);
    setNight(false);

    fetchDevices();
  };

  /* ================= DECREMENT MEDICINE ================= */

  const takePill = async (apiKey, medName) => {
    await axios.post(
      `${API}/api/device/decrement`,
      { name: medName },
      { headers: { "x-api-key": apiKey } }
    );

    fetchDevices();
  };

  /* ================= AUTH SCREEN ================= */

  if (!token) {
    return (
      <div className="container">
        <h2>{isRegistering ? "Register" : "Login"}</h2>

        {isRegistering && (
          <input placeholder="Name" onChange={(e) => setName(e.target.value)} />
        )}

        <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        {isRegistering ? (
          <>
            <button onClick={register}>Register</button>
            <p onClick={() => setIsRegistering(false)}>Login instead</p>
          </>
        ) : (
          <>
            <button onClick={login}>Login</button>
            <p onClick={() => setIsRegistering(true)}>Create account</p>
          </>
        )}
      </div>
    );
  }

  /* ================= DASHBOARD ================= */

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Your Devices</h2>
        <button
          onClick={logout}
          style={{ background: "red", color: "white" }}
        >
          Logout
        </button>
      </div>

      <div className="create-box">
        <input
          placeholder="Device Name"
          value={deviceName}
          onChange={(e) => setDeviceName(e.target.value)}
        />
        <button
          onClick={createDevice}
          style={{ background: "#4CAF50", color: "white" }}
        >
          Create Device
        </button>
      </div>

      <div className="device-grid">
        {devices.map((device) => (
          <div key={device._id} className="device-card">
            <h3>{device.deviceName}</h3>

            <h4>Add Medicine</h4>
            <input
              placeholder="Medicine Name"
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
            />
            <input
              type="number"
              placeholder="Count"
              value={medicineCount}
              onChange={(e) => setMedicineCount(e.target.value)}
            />

            <div style={{ marginBottom: "10px" }}>
              <label>
                <input
                  type="checkbox"
                  checked={morning}
                  onChange={() => setMorning(!morning)}
                />
                Morning
              </label>{" "}
              <label>
                <input
                  type="checkbox"
                  checked={afternoon}
                  onChange={() => setAfternoon(!afternoon)}
                />
                Afternoon
              </label>{" "}
              <label>
                <input
                  type="checkbox"
                  checked={night}
                  onChange={() => setNight(!night)}
                />
                Night
              </label>
            </div>

            <button
              onClick={() => addMedicine(device._id)}
              style={{ background: "#2196F3", color: "white" }}
            >
              Add Medicine
            </button>

            <hr />

            <h4>Medicines</h4>

            {device.medicines?.map((med, index) => (
              <div key={index} style={{ marginBottom: "15px" }}>
                <strong>{med.name}</strong>

                <p>
                  Count:{" "}
                  <span
                    className={
                      med.count <= 5
                        ? "warning"
                        : med.count <= 15
                        ? "medium"
                        : "good"
                    }
                  >
                    {med.count}
                  </span>
                </p>

                <div>
                  {med.schedule.morning && (
                    <span className="badge">🌅 Morning </span>
                  )}
                  {med.schedule.afternoon && (
                    <span className="badge">☀ Afternoon </span>
                  )}
                  {med.schedule.night && (
                    <span className="badge">🌙 Night </span>
                  )}
                </div>

                <button
                  onClick={() => takePill(device.apiKey, med.name)}
                  style={{
                    background: "#673ab7",
                    color: "white",
                    marginTop: "5px",
                  }}
                >
                  Take Pill
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
