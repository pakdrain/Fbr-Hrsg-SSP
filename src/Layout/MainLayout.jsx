import React from "react";
import { Outlet } from "react-router-dom";
import { Topbar } from "../Components/topbar";
import { Sidebar } from "../Components/sidebar";
import "../style/MainLayout.css";

export default function MainLayout() {
  return (
    <div className="layout-container">
      <Topbar />
      <div className="layout-body">
        <Sidebar />
        <div className="main-scrollable-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};