import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import AuthShell from "../../Components/Auth/AuthShell";
import LoginForm from "../../Components/Auth/LoginForm/LoginForm";
import RegisterForm from "../../Components/Auth/RegisterForm/RegisterForm";

const Auth = () => {
  const [joining, setJoining] = useState(false);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const location = useLocation();

  // Already signed in: nothing to do here, continue to where they were going
  if (isAuthenticated) {
    const from = location.state?.from;
    return <Navigate to={from ? `${from.pathname}${from.search || ""}` : "/home"} replace />;
  }

  return (
    <AuthShell
      title={joining ? "Create your account" : "Welcome back"}
      intro={
        joining
          ? "Save places, plan trips and talk to people who have been there."
          : "Log in to your saved places, plans and messages."
      }
    >
      <div className="auth-switch" role="tablist" aria-label="Log in or sign up">
        <button type="button" role="tab" aria-selected={!joining} onClick={() => setJoining(false)}>
          Log in
        </button>
        <button type="button" role="tab" aria-selected={joining} onClick={() => setJoining(true)}>
          Sign up
        </button>
      </div>
      {joining ? <RegisterForm onRegistrationSuccess={() => setJoining(false)} /> : <LoginForm />}
    </AuthShell>
  );
};

export default Auth;
