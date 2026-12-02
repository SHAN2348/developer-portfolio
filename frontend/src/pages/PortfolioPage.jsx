import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import SiteFooter from "../components/layout/SiteFooter";
import RevealOnScroll from "../components/common/RevealOnScroll";
import HeroSection from "../sections/HeroSection";
import AboutSection from "../sections/AboutSection";
import ProjectsSection from "../sections/ProjectsSection";
import SkillsSection from "../sections/SkillsSection";
import EducationSection from "../sections/EducationSection";
import ExperienceSection from "../sections/ExperienceSection";
import CertificationsSection from "../sections/CertificationsSection";
import AchievementsSection from "../sections/AchievementsSection";
import ResumeSection from "../sections/ResumeSection";
import ContactSection from "../sections/ContactSection";
import {
  getPublishedSections,
  findSectionByType,
  getProjects,
  getSkills,
  getEducation,
  getExperience,
  getCertifications,
  getAchievements,
  getResumes,
  getContact,
} from "../services/portfolioService";

function PortfolioPage() {
  // Read the saved name once, when the page first loads
  const [visitorName] = useState(() => sessionStorage.getItem("visitorName") || "");
  const [sections, setSections] = useState([]);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [contact, setContact] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Visitors must enter their name first
    if (!visitorName) {
      navigate("/");
    }
  }, [visitorName, navigate]);

  useEffect(() => {
    async function loadPortfolioData() {
      try {
        setSections(await getPublishedSections());
      } catch (error) {
        console.error("Could not load portfolio sections:", error);
      }

      try {
        setProjects(await getProjects());
      } catch (error) {
        console.error("Could not load projects:", error);
      }

      try {
        setSkills(await getSkills());
      } catch (error) {
        console.error("Could not load skills:", error);
      }

      try {
        setEducation(await getEducation());
      } catch (error) {
        console.error("Could not load education:", error);
      }

      try {
        setExperience(await getExperience());
      } catch (error) {
        console.error("Could not load experience:", error);
      }

      try {
        setCertifications(await getCertifications());
      } catch (error) {
        console.error("Could not load certifications:", error);
      }

      try {
        setAchievements(await getAchievements());
      } catch (error) {
        console.error("Could not load achievements:", error);
      }

      try {
        setResumes(await getResumes());
      } catch (error) {
        console.error("Could not load resumes:", error);
      }

      try {
        setContact(await getContact());
      } catch (error) {
        console.error("Could not load contact details:", error);
      }
    }

    loadPortfolioData();
  }, []);

  // The sections list holds only published sections, so a record means "shown"
  const heroSection = findSectionByType(sections, "hero");
  const aboutSection = findSectionByType(sections, "about");
  const isShown = (type) => findSectionByType(sections, type) !== null;
  const titleOf = (type) => findSectionByType(sections, type)?.title || "";

  return (
    <div id="top">
      <Navbar visitorName={visitorName} sections={sections} />
      <main className="portfolio-main">
        <HeroSection visitorName={visitorName} section={heroSection} />

        <RevealOnScroll>
          <AboutSection section={aboutSection} />
        </RevealOnScroll>

        {isShown("projects") && (
          <RevealOnScroll>
            <ProjectsSection projects={projects} title={titleOf("projects")} />
          </RevealOnScroll>
        )}

        {isShown("skills") && (
          <RevealOnScroll>
            <SkillsSection skills={skills} title={titleOf("skills")} />
          </RevealOnScroll>
        )}

        {isShown("education") && (
          <RevealOnScroll>
            <EducationSection education={education} title={titleOf("education")} />
          </RevealOnScroll>
        )}

        {isShown("experience") && (
          <RevealOnScroll>
            <ExperienceSection experiences={experience} title={titleOf("experience")} />
          </RevealOnScroll>
        )}

        {isShown("certifications") && (
          <RevealOnScroll>
            <CertificationsSection
              certifications={certifications}
              title={titleOf("certifications")}
            />
          </RevealOnScroll>
        )}

        {isShown("achievements") && (
          <RevealOnScroll>
            <AchievementsSection achievements={achievements} title={titleOf("achievements")} />
          </RevealOnScroll>
        )}

        {isShown("resume") && (
          <RevealOnScroll>
            <ResumeSection resumes={resumes} title={titleOf("resume")} />
          </RevealOnScroll>
        )}

        {isShown("contact") && (
          <RevealOnScroll>
            <ContactSection contact={contact} title={titleOf("contact")} />
          </RevealOnScroll>
        )}
      </main>

      <SiteFooter contact={contact} name={heroSection?.content?.name || ""} />
    </div>
  );
}

export default PortfolioPage;