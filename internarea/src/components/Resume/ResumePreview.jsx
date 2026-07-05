import React from "react";
import "./ResumePreview.css";

const ResumePreview = ({ data }) => {
  if (!data) {
    return <div className="resume-preview__empty">No resume data</div>;
  }

  return (
    <div className="resume-preview">
      <div className="resume-preview__header">
        {data.photo && (
          <img src={data.photo} alt="profile" className="resume-preview__photo" />
        )}
        <div className="resume-preview__title">
          <h1>{data.fullName}</h1>
          <p>{data.email} | {data.phone}</p>
        </div>
      </div>

      {data.personalInfo &&
        (data.personalInfo.address ||
          data.personalInfo.city ||
          data.personalInfo.country) && (
          <div className="resume-preview__section">
            <h3>Address</h3>
            <p>
              {data.personalInfo.address && `${data.personalInfo.address}, `}
              {data.personalInfo.city && `${data.personalInfo.city}, `}
              {data.personalInfo.state && `${data.personalInfo.state}, `}
              {data.personalInfo.country}
            </p>
          </div>
        )}

      {data.qualifications && data.qualifications.length > 0 && (
        <div className="resume-preview__section">
          <h3>Education</h3>
          {data.qualifications.map((qual, index) => (
            <div key={index} className="resume-preview__item">
              <div className="item-header">
                <h4>
                  {qual.degree} in {qual.field}
                </h4>
                <span className="year">{qual.year}</span>
              </div>
              <p className="institution">{qual.institution}</p>
              {qual.percentage && (
                <p className="percentage">CGPA: {qual.percentage}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {data.experience && data.experience.length > 0 && (
        <div className="resume-preview__section">
          <h3>Experience</h3>
          {data.experience.map((exp, index) => (
            <div key={index} className="resume-preview__item">
              <div className="item-header">
                <h4>{exp.jobTitle}</h4>
                <span className="duration">{exp.duration}</span>
              </div>
              <p className="company">{exp.company}</p>
              <p className="description">{exp.description}</p>
            </div>
          ))}
        </div>
      )}

      {data.skills && data.skills.length > 0 && (
        <div className="resume-preview__section">
          <h3>Skills</h3>
          <div className="skills-container">
            {data.skills.map((skill, index) => (
              <span key={index} className="skill-badge">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumePreview;
