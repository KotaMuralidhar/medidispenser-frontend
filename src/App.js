import React, { useState, useEffect } from "react";
import BASE_URL from "./api";
import "./App.css";

function App() {
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [deviceName, setDeviceName] = useState("");
  const [medicineCount, setMedicineCount] = useState("");

  const [user, setUser] = useState(null);
  const [apiKey, setApiKey] = useState("");

  // =========================
  // Keep User Logged In
  // =========================
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // =========================
  // REGISTER
  // =========================
  const register = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      alert(data.message);
    } catch (error) {
      alert("Error registering user");
    }
  };

  // =========================
  // LOGIN
  // =========================
  const login = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        alert("Login successful");
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("Login failed");
    }
  };

  // =========================
  // LOGOUT
  // =========================
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // =========================
  // CREATE DEVICE
  // =========================
  const createDevice = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/device/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          deviceName,
        }),
      });

      const data = await res.json();

      if (data.apiKey) {
        setApiKey(data.apiKey);
        alert("Device created successfully!");
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert("Error creating device");
    }
  };

  // =========================
  // UPDATE DEVICE (Simulate ESP)
  // =========================
  const updateDevice = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/device/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          medicineCount: Number(medicineCount),
        }),
      });

      const data = await res.json();
      alert(data.message);
    } catch (error) {
      alert("Error updating device");
    }
  };

  // =========================
  // AUTH SCREEN
  // =========================
  if (!user) {
    return (
      <div style={{ padding: 40 }}>
        <h2>MediDispenser</h2>

        {!isLogin && (
          <>
            <input
              placeholder="Name"
              onChange={(e) => setName(e.target.value)}
            />
            <br /><br />
          </>
        )}

        <input
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />
        <br /><br />

        <input
          placeholder="Password"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
        />
        <br /><br />

        {isLogin ? (
          <button onClick={login}>Login</button>
        ) : (
          <button onClick={register}>Register</button>
        )}

        <br /><br />

        <button onClick={() => setIsLogin(!isLogin)}>
          Switch to {isLogin ? "Register" : "Login"}
        </button>
      </div>
    );
  }

  // =========================
  // DASHBOARD
  // =========================
  return (
    <div style={{ padding: 40 }}>
      <h2>Welcome, {user.name}</h2>

      <button onClick={logout}>Logout</button>

      <hr />

      <h3>Create Device</h3>
      <input
        placeholder="Device Name"
        onChange={(e) => setDeviceName(e.target.value)}
      />
      <br /><br />
      <button onClick={createDevice}>Create Device</button>

      {apiKey && (
        <>
          <p><strong>API Key:</strong> {apiKey}</p>

          <hr />

          <h3>Update Medicine Count (Simulate ESP)</h3>
          <input
            placeholder="Medicine Count"
            onChange={(e) => setMedicineCount(e.target.value)}
          />
          <br /><br />
          <button onClick={updateDevice}>Update Device</button>
        </>
      )}
    </div>
  );
}

export default App;
