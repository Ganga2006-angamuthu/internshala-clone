import React, { useState } from "react";
import "./ResumeForm.css";

const ResumeForm = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    photo: null,
    personalInfo: {
      dateOfBirth: "",
      address: "",
      city: "",
      state: "",
      country: "",
      postalCode: "",
    },
    qualifications: [{ degree: "", field: "", institution: "", year: "", percentage: "" }],
    experience: [{ jobTitle: "", company: "", duration: "", description: "" }],
    skills: [],
  });

  const [photoPreview, setPhotoPreview] = useState(null);
  const [newSkill, setNewSkill] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePersonalInfoChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [name]: value,
      },
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result;
      setPhotoPreview(base64);
      setFormData((prev) => ({
        ...prev,
        photo: base64,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleQualificationChange = (index, field, value) => {
    const newQualifications = [...formData.qualifications];
    newQualifications[index][field] = value;
    setFormData((prev) => ({
      ...prev,
      qualifications: newQualifications,
    }));
  };

  const addQualification = () => {
    setFormData((prev) => ({
      ...prev,
      qualifications: [
        ...prev.qualifications,
        { degree: "", field: "", institution: "", year: "", percentage: "" },
      ],
    }));
  };

  const removeQualification = (index) => {
    setFormData((prev) => ({
      ...prev,
      qualifications: prev.qualifications.filter((_, i) => i !== index),
    }));
  };

  const handleExperienceChange = (index, field, value) => {
    const newExperience = [...formData.experience];
    newExperience[index][field] = value;
    setFormData((prev) => ({
      ...prev,
      experience: newExperience,
    }));
  };

  const addExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { jobTitle: "", company: "", duration: "", description: "" },
      ],
    }));
  };

  const removeExperience = (index) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  const addSkill = () => {
    if (newSkill.trim()) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill("");
    }
  };

  const removeSkill = (index) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form className="resume-form" onSubmit={handleSubmit}>
      <div className="form-section">
        <h2>Personal Information</h2>

        <div className="form-group">
          <label htmlFor="fullName">Full Name *</label>
          <input
            id="fullName"
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleInputChange}
            placeholder="John Doe"
            required
            disabled={isLoading}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="john@example.com"
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone *</label>
            <input
              id="phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="+91 9876543210"
              required
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="photo">Profile Photo</label>
          <input
            id="photo"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            disabled={isLoading}
          />
          {photoPreview && (
            <div className="photo-preview">
              <img src={photoPreview} alt="preview" />
            </div>
          )}
        </div>
      </div>

      <div className="form-section">
        <h2>Additional Personal Info</h2>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="dateOfBirth">Date of Birth</label>
            <input
              id="dateOfBirth"
              type="date"
              name="dateOfBirth"
              value={formData.personalInfo.dateOfBirth}
              onChange={handlePersonalInfoChange}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <input
              id="address"
              type="text"
              name="address"
              value={formData.personalInfo.address}
              onChange={handlePersonalInfoChange}
              placeholder="123 Street Name"
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="city">City</label>
            <input
              id="city"
              type="text"
              name="city"
              value={formData.personalInfo.city}
              onChange={handlePersonalInfoChange}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="state">State</label>
            <input
              id="state"
              type="text"
              name="state"
              value={formData.personalInfo.state}
              onChange={handlePersonalInfoChange}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="country">Country</label>
            <input
              id="country"
              type="text"
              name="country"
              value={formData.personalInfo.country}
              onChange={handlePersonalInfoChange}
              disabled={isLoading}
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="section-header">
          <h2>Education</h2>
          <button
            type="button"
            className="add-btn"
            onClick={addQualification}
            disabled={isLoading}
          >
            + Add Education
          </button>
        </div>

        {formData.qualifications.map((qual, index) => (
          <div key={index} className="sub-form">
            <div className="form-row">
              <div className="form-group">
                <label>Degree</label>
                <input
                  type="text"
                  value={qual.degree}
                  onChange={(e) =>
                    handleQualificationChange(index, "degree", e.target.value)
                  }
                  placeholder="B.Tech"
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label>Field of Study</label>
                <input
                  type="text"
                  value={qual.field}
                  onChange={(e) =>
                    handleQualificationChange(index, "field", e.target.value)
                  }
                  placeholder="Computer Science"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Institution</label>
                <input
                  type="text"
                  value={qual.institution}
                  onChange={(e) =>
                    handleQualificationChange(index, "institution", e.target.value)
                  }
                  placeholder="University Name"
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label>Year</label>
                <input
                  type="text"
                  value={qual.year}
                  onChange={(e) =>
                    handleQualificationChange(index, "year", e.target.value)
                  }
                  placeholder="2023"
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label>Percentage/CGPA</label>
                <input
                  type="text"
                  value={qual.percentage}
                  onChange={(e) =>
                    handleQualificationChange(index, "percentage", e.target.value)
                  }
                  placeholder="8.5"
                  disabled={isLoading}
                />
              </div>
            </div>

            {formData.qualifications.length > 1 && (
              <button
                type="button"
                className="remove-btn"
                onClick={() => removeQualification(index)}
                disabled={isLoading}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="form-section">
        <div className="section-header">
          <h2>Experience</h2>
          <button
            type="button"
            className="add-btn"
            onClick={addExperience}
            disabled={isLoading}
          >
            + Add Experience
          </button>
        </div>

        {formData.experience.map((exp, index) => (
          <div key={index} className="sub-form">
            <div className="form-row">
              <div className="form-group">
                <label>Job Title</label>
                <input
                  type="text"
                  value={exp.jobTitle}
                  onChange={(e) =>
                    handleExperienceChange(index, "jobTitle", e.target.value)
                  }
                  placeholder="Software Engineer"
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label>Company</label>
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) =>
                    handleExperienceChange(index, "company", e.target.value)
                  }
                  placeholder="Company Name"
                  disabled={isLoading}
                />
              </div>

              <div className="form-group">
                <label>Duration</label>
                <input
                  type="text"
                  value={exp.duration}
                  onChange={(e) =>
                    handleExperienceChange(index, "duration", e.target.value)
                  }
                  placeholder="Jan 2023 - Dec 2023"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={exp.description}
                onChange={(e) =>
                  handleExperienceChange(index, "description", e.target.value)
                }
                placeholder="Describe your responsibilities and achievements"
                disabled={isLoading}
                rows={3}
              />
            </div>

            {formData.experience.length > 1 && (
              <button
                type="button"
                className="remove-btn"
                onClick={() => removeExperience(index)}
                disabled={isLoading}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="form-section">
        <h2>Skills</h2>
        <div className="skills-input-group">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="e.g., JavaScript, React, Python"
            disabled={isLoading}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
          />
          <button
            type="button"
            className="add-skill-btn"
            onClick={addSkill}
            disabled={isLoading}
          >
            Add Skill
          </button>
        </div>

        <div className="skills-list">
          {formData.skills.map((skill, index) => (
            <div key={index} className="skill-tag">
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => removeSkill(index)}
                disabled={isLoading}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="submit-btn"
          disabled={isLoading || !formData.fullName || !formData.email || !formData.phone}
        >
          {isLoading ? "Saving..." : "Continue to Payment"}
        </button>
      </div>
    </form>
  );
};

export default ResumeForm;
