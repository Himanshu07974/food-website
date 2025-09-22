// src/routes/AppRoutes.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import UserRegister from "../pages/auth/UserRegister";
import UserLogin from "../pages/auth/UserLogin";
import PartnerRegister from "../pages/auth/PartnerRegister";
import PartnerLogin from "../pages/auth/PartnerLogin";
import Home from "../pages/general/Home";
import CreateFood from "../pages/food-partner/CreateFood";
import PartnerProfile from "../pages/food-partner/Profile";
import EditFood from "../pages/food-partner/EditFood";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Default root -> login */}
      <Route path="/" element={<Navigate to="/user/login" replace />} />

      {/* Auth pages */}
      <Route path="/user/register" element={<UserRegister />} />
      <Route path="/user/login" element={<UserLogin />} />
      <Route path="/food-partner/register" element={<PartnerRegister />} />
      <Route path="/food-partner/login" element={<PartnerLogin />} />

      {/* Home page */}
      <Route path="/home" element={<Home />} />

      {/* Food partner routes */}
      <Route path="/create-food" element={<CreateFood />} />
      <Route path="/food-partner/:id" element={<PartnerProfile />} />
      <Route path="/edit-food/:id" element={<EditFood />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/user/login" replace />} />
    </Routes>
  );
}
