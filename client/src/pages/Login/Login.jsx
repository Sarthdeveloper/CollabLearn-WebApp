import React, { useState, useContext } from "react";
import "./Login.css";
import bg from "../../assets/background_image.png";
import googlebutton from "../../assets/Google_Button.png";

import { auth } from "../../firebase";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";

import api from "../../api/axios.js";
import { AuthContext } from "../../context/authContext.jsx";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [state, setState] = useState("Create Account");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const provider = new GoogleAuthProvider();

  // Google Login
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      setUser(user);

      localStorage.setItem("username", user.displayName);

      

      navigate("/chat");
    } catch (error) {
      console.error(error);
    }
  };

  // Input change handler
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let response;

      if (state === "Create Account") {
        response = await api.post("/signup", formData);
      } else {
        response = await api.post("/signin", formData);
      }

      const user = response.data.user;

      setUser(user);

      // create username
      const username = `${user.firstName}`;

      // store locally for chat
      localStorage.setItem("username", username);

      navigate("/chat");
    } catch (error) {
      console.error("Auth error:", error.response?.data || error.message);
    }
  };

  return (
    <div className="login">
      <img src={bg} alt="Background" className="bg" />

      <div className="login-section">
        <div className="login-content">
          {state === "Create Account" ? (
            <>
              <h1>Create an account</h1>
              <p>
                Already have an account?{" "}
                <span
                  className="in-between"
                  onClick={() => setState("Sign In")}
                >
                  Sign In
                </span>
              </p>
            </>
          ) : (
            <>
              <h1>Sign in to your account</h1>
              <p>
                Don't have an account?{" "}
                <span
                  className="in-between"
                  onClick={() => setState("Create Account")}
                >
                  Create Account
                </span>
              </p>
            </>
          )}

          <form onSubmit={handleSubmit}>
            {state === "Create Account" && (
              <div className="names">
                <input
                  type="text"
                  placeholder="First Name"
                  className="form-input"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                />

                <input
                  type="text"
                  placeholder="Last Name"
                  className="form-input"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>
            )}

            <input
              type="email"
              placeholder="Email"
              className="form-input"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />

            <input
              type="password"
              placeholder="Password"
              className="form-input"
              name="password"
              value={formData.password}
              onChange={handleChange}
            />

            <div className="terms">
              <input type="checkbox" className="form-checkbox" />
              <span>
                I agree to the{" "}
                <span className="in-between">Terms & Conditions</span>
              </span>
            </div>

            <button type="submit" className="form-button">
              {state}
            </button>
          </form>

          <div className="divider">
            <span>Or register with</span>
          </div>

          <button className="google-button" onClick={handleGoogleLogin}>
            <img
              src={googlebutton}
              alt="Google Sign-In"
              className="google-sign-in"
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
