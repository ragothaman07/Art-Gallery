import React, { useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Header = ({ activeTab, setActiveTab }) => {
  const userName = localStorage.getItem("userName") || "User";
  const userId = localStorage.getItem("userId");
  const profilePictureUrl = localStorage.getItem("profilePictureUrl");
  const token = localStorage.getItem("token");
  const [showDropdown, setShowDropdown] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Get first letter for profile picture placeholder
  const profileInitial = userName.charAt(0).toUpperCase();

  // Toggle button label and target tab
  const isUpload = activeTab === "upload";
  const buttonLabel = isUpload ? "Gallery" : "Upload";
  const targetTab = isUpload ? "gallery" : "upload";

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("profilePictureUrl");
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleProfilePictureClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      console.log("Uploading file:", file.name, "Size:", file.size, "Type:", file.type);
      console.log("User ID:", userId);
      console.log("Token exists:", !!token);
      
      if (!token) {
        alert("Please log in again. Your session may have expired.");
        handleLogout();
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert("Please select an image file (JPEG, PNG, GIF, etc.)");
        setShowDropdown(false);
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        setShowDropdown(false);
        return;
      }

      try {
        const formData = new FormData();
        formData.append("file", file);
        
        console.log("Sending request to:", `http://localhost:8080/api/users/${userId}/profile-picture`);
        
        const response = await axios.post(
          `http://localhost:8080/api/users/${userId}/profile-picture`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              "Authorization": `Bearer ${token}`
            },
            timeout: 30000
          }
        );

        console.log("Server response:", response.data);

        if (response.data.success) {
          localStorage.setItem("profilePictureUrl", response.data.profilePictureUrl);
          alert("Profile picture updated successfully!");
          window.location.reload();
        } else {
          alert("Failed to upload profile picture: " + response.data.message);
        }
      } catch (error) {
        console.error("Upload error:", error);
        
        if (error.response) {
          console.error("Response status:", error.response.status);
          console.error("Response data:", error.response.data);
          
          if (error.response.status === 401) {
            alert("Authentication failed. Please log in again.");
            handleLogout();
          } else if (error.response.status === 403) {
            alert("You don't have permission to upload profile pictures.");
          } else if (error.response.status === 404) {
            alert("User not found. Please log in again.");
            handleLogout();
          } else {
            alert(`Failed to upload profile picture: ${error.response.data.message || "Server error"}`);
          }
        } else if (error.request) {
          console.error("No response received:", error.request);
          alert("Failed to connect to server. Please check your internet connection and make sure the backend is running.");
        } else {
          alert("Failed to upload profile picture. Please try again.");
        }
      }
    }
    setShowDropdown(false);
  };

  return (
    <div className="bg-white shadow-md flex justify-between items-center px-6 py-3 relative">
      <h1 className="text-xl font-bold text-gray-700">🎨 Art Gallery</h1>

      <div className="flex items-center space-x-6">
        {/* Magic Button */}
        <button
          onClick={() => setActiveTab(targetTab)}
          className="cursor-pointer font-semibold overflow-hidden relative z-10 border border-green-500 group px-8 py-2 rounded"
        >
          <span className="relative z-10 text-green-500 group-hover:text-white text-lg duration-500">
            {buttonLabel}
          </span>
          <span className="absolute w-full h-full bg-green-500 -left-32 top-0 -rotate-45 group-hover:rotate-0 group-hover:left-0 duration-500"></span>
          <span className="absolute w-full h-full bg-green-500 -right-32 top-0 -rotate-45 group-hover:rotate-0 group-hover:right-0 duration-500"></span>
        </button>

        {/* User Profile with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center space-x-2 focus:outline-none"
          >
            {profilePictureUrl ? (
              <img
                src={`http://localhost:8080${profilePictureUrl}`}
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover"
                onError={(e) => {
                  // If profile picture fails to load, fall back to initial
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div className={`w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold ${profilePictureUrl ? 'hidden' : ''}`}>
              {profileInitial}
            </div>
            <span className="text-sm font-medium text-gray-800">{userName}</span>
            <svg 
              className={`w-4 h-4 text-gray-600 transition-transform ${showDropdown ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Dropdown Menu */}
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <button
                onClick={handleProfilePictureClick}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Upload Profile Picture
              </button>
              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {showDropdown && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
};

export default Header;