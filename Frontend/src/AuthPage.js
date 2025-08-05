
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
// import axios from "../api/axios";   //  import axios instance
import axios from "./api/axios";   //  import axios instance
import 'bootstrap/dist/css/bootstrap.min.css';
import './AuthPage.css';
import TripAdvisorLogo from './Assets/images/TripAdvisorLogo2.png';
import { FaEye, FaEyeSlash } from "react-icons/fa";



export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const toggleForm = () => setIsLogin(!isLogin);

  //  Form state
  const [errors, setErrors] = useState({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const togglePasswordVisibility = () => setShowPassword(prev => !prev);
  const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(prev => !prev);


  const navigate = useNavigate();


  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/home");
    }
  }, [navigate]);

  //  Handle Submit
const handleSubmit = async (e) => {
  e.preventDefault();

  const isValid = validateForm();
  if (!isValid) return;

  try {
    if (isLogin) {
      // 🔐 LOGIN
      const res = await axios.post("/auth/login", { email, password });

      alert(" Logged in successfully!");



      //  Save token + user info
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      //  Redirect to Home
      navigate("/home");
    } else {
      //  REGISTER
      if (password !== confirmPassword) {
        alert("❌ Passwords do not match!");
        return;
      }

      await axios.post("/auth/register", { name, email, password });

      alert(" Registered successfully! Please login.");
      setIsLogin(true);
      navigate("/");
    }

    setPassword("");
    setConfirmPassword("");
  } catch (error) {
    console.error(error);
    alert(" Something went wrong: " + (error.response?.data?.message || error.message));
  }
};

const validateForm = () => {
  const newErrors = {};

  // Name: required, only letters and spaces
  if (!isLogin && !name.trim()) {
    newErrors.name = "Full name is required.";
  } else if (!isLogin && !/^[A-Za-z\s]+$/.test(name)) {
    newErrors.name = "Name must contain only letters and spaces.";
  }

  // Email: required + valid format
  if (!email.trim()) {
    newErrors.email = "Email is required.";
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    newErrors.email = "Enter a valid email address.";
  }

  // Password: required + 8+ chars, 1 uppercase, 1 lowercase, 1 special
  if (!password.trim()) {
    newErrors.password = "Password is required.";
  } else if (
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,}$/.test(password)
  ) {
    newErrors.password =
      "Password must be 8+ characters with uppercase, lowercase, and special character.";
  }

  // Confirm password: required + match password
  if (!isLogin && !confirmPassword.trim()) {
    newErrors.confirmPassword = "Please confirm your password.";
  } else if (!isLogin && confirmPassword !== password) {
    newErrors.confirmPassword = "Passwords do not match.";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};



  return (
    <div className="auth-container d-flex flex-column min-vh-100">
      {/* HEADER */}
      <header className="header py-3 shadow-sm">
        <div className="container d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center">
            <img src={TripAdvisorLogo} alt="TripAdvisor Logo" className="header-logo" />
            <h2 className="header-title">TripAdvisor</h2>
          </div>
          <nav className="d-flex gap-3">
<button className="nav-link btn btn-link p-0" onClick={() => navigate("/home")}>Home</button>
            <a href="#" className="nav-link">About</a>
            <a href="#" className="nav-link">Contact</a>
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="flex-grow-1 d-flex justify-content-center align-items-center">
        <div className="auth-card shadow-lg p-4">
          <div className="text-center mb-4">
            <img src={TripAdvisorLogo} alt="TripAdvisor Logo" className="card-logo" />
            <div className="divider"></div>
            <h3 className="mt-1 fw-bold card-title">
              {isLogin ? "Welcome Back" : "Join TripAdvisor"}
            </h3>
            <p className="text-muted card-subtitle">
              {isLogin ? "Log in to explore amazing trips" : "Sign up to start planning your next adventure"}
            </p>
          </div>

          {/* Google Button */}
          <div className="text-center mb-3">
            <button className="btn w-100 btn-lg rounded-pill google-btn">
              <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google Logo" className="google-logo" />
              Continue with Google
            </button>
          </div>

          {/* Divider */}
          <div className="d-flex align-items-center my-3">
            <hr className="flex-grow-1" />
            <span className="mx-2 text-muted">OR</span>
            <hr className="flex-grow-1" />
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit}>
            {/* Name */}
            {!isLogin && (
              <div className="mb-3">
                <label className="form-label fw-semibold">Full Name</label>
                <input 
                  type="text"
                  className={`form-control form-control-lg rounded-pill ${errors.name ? "is-invalid" : ""}`}
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>
            )}

            {/* Email */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Email Address</label>
              <input 
                type="email"
                className={`form-control form-control-lg rounded-pill ${errors.email ? "is-invalid" : ""}`}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>

            {/* Password */}
            <div className="mb-3 position-relative">
              <label className="form-label fw-semibold">Password</label>
              <input
                type={showPassword ? "text" : "password"}
                className={`form-control form-control-lg rounded-pill ${errors.password ? "is-invalid" : ""}`}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="btn position-absolute end-0 me-3"
                onClick={togglePasswordVisibility}
                style={{
                  top: "70%",  // ✅ Move the icon slightly lower
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  padding: 0,
                  lineHeight: 1,
                }}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
              {errors.password && <div className="invalid-feedback">{errors.password}</div>}
            </div>


            {/* Confirm Password */}
            {!isLogin && (
              <div className="mb-3">
                <label className="form-label fw-semibold">Confirm Password</label>
                <input 
                  type="password"
                  className={`form-control form-control-lg rounded-pill ${errors.confirmPassword ? "is-invalid" : ""}`}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
              </div>
            )}


            <button type="submit" className="btn w-100 btn-lg mt-2 rounded-pill login-btn">
              {isLogin ? "Login" : "Sign Up"}
            </button>
          </form>

          {/* Toggle */}
          <div className="text-center mt-3">
            <small className="text-muted">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button onClick={toggleForm} className="btn btn-link p-0 ms-1 fw-semibold toggle-link-green">
                {isLogin ? "Sign Up" : "Login"}
              </button>
            </small>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="footer py-4 mt-auto">
        <div className="container text-center">
          <p className="footer-text">© {new Date().getFullYear()} TripAdvisor Clone | Designed for a modern travel experience</p>
          <div className="footer-links">
            <a href="#" className="footer-link">Privacy Policy</a>
            <a href="#" className="footer-link">Terms of Service</a>
            <a href="#" className="footer-link">Help</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
