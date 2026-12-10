"use client";

import { RequiredNote } from "@/components/admin/RequiredNote";
import { AboutPhotoField } from "@/components/admin/AboutPhotoField";
import { useState, useEffect } from "react";
import { useAdminProfile } from "@/hooks/useAdminProfile";
import { MarkdownEditor } from "@/components/MarkdownEditor";
import { ListManager } from "@/components/AdminProfileData";
import { useToast, ToastMessages } from "@/components/Toast";

type ProfileData = {
  // Personal Information
  firstName: string;
  lastName: string;
  email: string;
  businessEmail: string;
  phone: string;
  about: string;

  // Company Information
  companyName: string;
  companyAddress: string;

  // Professional Information
  insuranceProvider: string;
  yearsOfExperience: string;
  specializations: string;
  certifications: string;
  responseTime: string;

  // Banking Information
  bankName: string;
  accountNumber: string;
  sortCode: string;

  // Avatar
  avatar: string;
};

type PasswordData = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<
    "personal" | "professional" | "security"
  >("personal");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const { profile: dbProfile, loading } = useAdminProfile();
  const { showSuccess, showError } = useToast();

  const [profileData, setProfileData] = useState<ProfileData>({
    firstName: "",
    lastName: "",
    email: "",
    businessEmail: "",
    phone: "",
    about: "",

    companyName: "",
    companyAddress: "",

    insuranceProvider: "",
    yearsOfExperience: "",
    specializations: "",
    certifications: "",
    responseTime: "",

    bankName: "",
    accountNumber: "",
    sortCode: "",

    avatar: "",
  });

  const [passwordData, setPasswordData] = useState<PasswordData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    // Load profile data from database
    if (dbProfile && !loading) {
      const [firstName, ...lastNameParts] = dbProfile.name.split(" ");
      const lastName = lastNameParts.join(" ");

      setProfileData({
        firstName: firstName || "Plamen",
        lastName: lastName || "Zhelev",
        email: dbProfile.email || process.env.NEXT_PUBLIC_ADMIN_EMAIL || "plamen@fixmyleak.co.uk",
        businessEmail: dbProfile.business_email || process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "admin@fixmyleak.co.uk",
        phone: dbProfile.phone || "",
        about: dbProfile.about || "",

        companyName: dbProfile.company_name || "Fix My Leak",
        companyAddress: dbProfile.company_address || "London, UK",

        insuranceProvider: dbProfile.insurance_provider || "",
        yearsOfExperience: dbProfile.years_of_experience || "",
        specializations: dbProfile.specializations || "",
        certifications: dbProfile.certifications || "",
        responseTime: dbProfile.response_time || "",

        bankName: dbProfile.bank_name || "",
        accountNumber: dbProfile.account_number || "",
        sortCode: dbProfile.sort_code || "",

        avatar: "",
      });
    }
  }, [dbProfile, loading]);

  const handleSave = async () => {
    if (!profileData.firstName.trim() || !profileData.businessEmail.trim() || !profileData.phone.trim()) {
      showError("Not saved", "Fill in the first name, business email and phone number.");
      return;
    }

    setIsSaving(true);
    setSaveMessage("");

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          businessEmail: profileData.businessEmail,
          phone: profileData.phone,
          about: profileData.about,
          companyName: profileData.companyName,
          companyAddress: profileData.companyAddress,
          insuranceProvider: profileData.insuranceProvider,
          yearsOfExperience: profileData.yearsOfExperience,
          specializations: profileData.specializations,
          certifications: profileData.certifications,
          responseTime: profileData.responseTime,
          bankName: profileData.bankName,
          accountNumber: profileData.accountNumber,
          sortCode: profileData.sortCode,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save profile");
      }

      const data = await response.json();
      setSaveMessage("Profile updated successfully!");
      setTimeout(() => setSaveMessage(""), 3000);
      showSuccess("Profile Updated", "Profile updated successfully!");
    } catch (error) {
      console.error("Error saving profile:", error);
      setSaveMessage("Error saving profile. Please try again.");
      setTimeout(() => setSaveMessage(""), 3000);
      showError("Save Failed", "Failed to save profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword) {
      showError(ToastMessages.general.validationError.title, "Enter your current password.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showError(
        ToastMessages.general.validationError.title,
        "New password and confirmation do not match."
      );
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showError(
        ToastMessages.general.validationError.title,
        "Password must be at least 6 characters long."
      );
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to change password");
      }

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowPasswordForm(false);
      showSuccess(
        ToastMessages.profile.passwordChanged.title,
        ToastMessages.profile.passwordChanged.message
      );
    } catch (error) {
      showError(
        ToastMessages.profile.error.title,
        ToastMessages.profile.error.message
      );
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { 
      id: "personal", 
      name: "Personal Info", 
      icon: (
        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    { 
      id: "security", 
      name: "Security", 
      icon: (
        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      )
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
          My Profile
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Manage your personal information and professional credentials
        </p>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200/80 dark:border-gray-800 p-4 sm:p-6 transition-colors duration-300">
        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-5">
          <div className="relative shrink-0">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-md shadow-blue-600/20">
              <span className="text-white font-semibold text-xl">
                {profileData.firstName[0] || "?"}
                {profileData.lastName[0] || "?"}
              </span>
            </div>
          </div>
          <div className="flex-1 text-center sm:text-left min-w-0">
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-gray-900 dark:text-white">
              {profileData.firstName} {profileData.lastName}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-0.5 truncate">{profileData.email}</p>
            <p className="text-gray-500 dark:text-gray-500 text-xs sm:text-sm truncate">{profileData.phone}</p>
            <span className="inline-flex items-center mt-2 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-200 dark:ring-emerald-500/30">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full mr-1.5 sm:mr-2" />
              Administrator
            </span>
          </div>
          {saveMessage && (
            <div className={`px-4 py-2 rounded-xl text-sm font-medium ${
              saveMessage.includes("Error") || saveMessage.includes("do not match") || saveMessage.includes("must be")
                ? "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                : "bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300"
            }`}>
              {saveMessage}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200/80 dark:border-gray-800 overflow-hidden transition-colors duration-300">
        <div className="flex gap-1 overflow-x-auto border-b border-gray-200/80 px-3 pt-1 dark:border-gray-800 sm:px-5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                  : "border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
              }`}
              onClick={() => setActiveTab(tab.id as any)}
            >
              <span className="flex-shrink-0">{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-6">
          {/* Personal Information Tab */}
          {activeTab === "personal" && (
            <div className="space-y-5 sm:space-y-6">
              <AboutPhotoField />
              {/* Personal Information Card */}
              <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/30 p-4 sm:p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Personal Information
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label data-required htmlFor="profile-profile-data-first-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      First Name
                    </label>
                    <input aria-required="true" id="profile-profile-data-first-name"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                      type="text"
                      value={profileData.firstName}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          firstName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-profile-data-last-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      Last Name
                    </label>
                    <input id="profile-profile-data-last-name"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                      type="text"
                      value={profileData.lastName}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          lastName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-profile-data-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      Admin Email (Login)
                    </label>
                    <input id="profile-profile-data-email"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl shadow-sm cursor-not-allowed transition-colors duration-300"
                      type="email"
                      value={profileData.email}
                      readOnly
                      title="Admin email cannot be changed for security reasons"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      This email is used for admin login and cannot be changed.
                    </p>
                  </div>
                  <div>
                    <label data-required htmlFor="profile-profile-data-business-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      Business Email
                    </label>
                    <input aria-required="true" id="profile-profile-data-business-email"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                      type="email"
                      value={profileData.businessEmail}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          businessEmail: e.target.value,
                        })
                      }
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      This email will be displayed to customers and used for business communications.
                    </p>
                  </div>
                  <div>
                    <label data-required htmlFor="profile-profile-data-phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      Phone Number
                    </label>
                    <input aria-required="true" id="profile-profile-data-phone"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          phone: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* About Me Card */}
              <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-700">
                <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4 transition-colors duration-300">
                  About Me
                </h4>
                <MarkdownEditor
                  label="About"
                  value={profileData.about}
                  onChange={(value) =>
                    setProfileData({ ...profileData, about: value })
                  }
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 transition-colors duration-300">
                  This will be displayed on your public profile page.
                </p>
              </div>

              {/* Professional Information Card */}
              <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/30 p-4 sm:p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Professional Information
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="profile-profile-data-years-of-experience" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      Years of Experience
                    </label>
                    <input id="profile-profile-data-years-of-experience"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                      type="text"
                      placeholder="e.g., 10+ Years"
                      value={profileData.yearsOfExperience}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          yearsOfExperience: e.target.value,
                        })
                      }
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      This will be displayed on your website (e.g., "10+ Years").
                    </p>
                  </div>

                  <div>
                    <label htmlFor="profile-profile-data-insurance-provider" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      Insurance Provider
                    </label>
                    <input id="profile-profile-data-insurance-provider"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                      type="text"
                      placeholder="e.g., Zurich Insurance"
                      value={profileData.insuranceProvider}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          insuranceProvider: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <ListManager
                      value={profileData.specializations}
                      onChange={(value) =>
                        setProfileData({
                          ...profileData,
                          specializations: value,
                        })
                      }
                      label="Areas of Expertise"
                      placeholder="e.g., Emergency repairs"
                      description="List your main areas of expertise. Press Enter or click + to add each item."
                    />
                  </div>
                  <div>
                    <ListManager
                      value={profileData.certifications}
                      onChange={(value) =>
                        setProfileData({
                          ...profileData,
                          certifications: value,
                        })
                      }
                      label="Certifications"
                      placeholder="e.g., Gas Safe Registered"
                      description="List your professional certifications and qualifications. Press Enter or click + to add each item."
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-profile-data-response-time" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      Response Time
                    </label>
                    <input id="profile-profile-data-response-time"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                      type="text"
                      placeholder="e.g., 45 minutes"
                      value={profileData.responseTime}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          responseTime: e.target.value,
                        })
                      }
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Your typical response time for customer inquiries.
                    </p>
                  </div>
                </div>
              </div>

              {/* Company Information Card */}
              <div className="rounded-2xl border border-gray-200/80 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/30 p-4 sm:p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                    <svg className="w-5 h-5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Company Information
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="profile-profile-data-company-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      Company Name
                    </label>
                    <input id="profile-profile-data-company-name"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                      type="text"
                      placeholder="e.g., Fix My Leak"
                      value={profileData.companyName}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          companyName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="profile-profile-data-company-address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                      Company Address
                    </label>
                    <textarea id="profile-profile-data-company-address"
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300 resize-none"
                      rows={3}
                      placeholder="e.g., 123 Main Street, London, SW1A 1AA"
                      value={profileData.companyAddress}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          companyAddress: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-4">
                <RequiredNote />
                <button
                  className="shrink-0 px-6 py-3 bg-blue-600 dark:bg-blue-500 text-white rounded-xl hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300 font-medium shadow-sm"
                  disabled={isSaving}
                  onClick={handleSave}
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <div className="p-5 sm:p-6 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                    <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Account Security
                  </h3>
                </div>
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 sm:p-5 border border-gray-200/80 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-300">
                        Password
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-300">
                        At least 6 characters
                      </p>
                    </div>
                    <button
                      className="px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-300"
                      onClick={() => setShowPasswordForm(!showPasswordForm)}
                    >
                      {showPasswordForm ? "Cancel" : "Change Password"}
                    </button>
                  </div>
                </div>

                {showPasswordForm && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    <div>
                      <label data-required htmlFor="profile-password-data-current-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                        Current Password
                      </label>
                      <input aria-required="true" id="profile-password-data-current-password"
                        className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            currentPassword: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label data-required htmlFor="profile-password-data-new-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                        New Password
                      </label>
                      <input aria-required="true" id="profile-password-data-new-password"
                        className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            newPassword: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label data-required htmlFor="profile-password-data-confirm-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
                        Confirm Password
                      </label>
                      <input aria-required="true" id="profile-password-data-confirm-password"
                        className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors duration-300"
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            confirmPassword: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="md:col-span-3">
                      <button
                        className="px-6 py-3 bg-blue-600 dark:bg-blue-500 text-white shadow-sm rounded-xl hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300"
                        disabled={isSaving}
                        onClick={handleChangePassword}
                      >
                        {isSaving ? "Changing..." : "Change Password"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
