import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../header/Header";
import Gallery from "./gallery/Gallery";
import Upload from "./upload/Upload";

const Home = () => {
  const [activeTab, setActiveTab] = useState("gallery");
  const navigate = useNavigate();

  // Check if user is authenticated
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="w-full h-screen flex flex-col">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 p-4 overflow-y-auto">
        {activeTab === "gallery" && <Gallery />}
        {activeTab === "upload" && <Upload />}
      </div>
    </div>
  );
};

export default Home;