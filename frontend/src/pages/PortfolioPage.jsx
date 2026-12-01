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

  const heroSection = findSectionByType(sections, "hero");
  const heroName = heroSection?.content?.name || "";
  const aboutSection = findSectionByType(sections, "about");

  return (
    <div id="top">
      <Navbar visitorName={visitorName} />
      <main className="portfolio-main">
        <HeroSection visitorName={visitorName} section={heroSection} />

        <RevealOnScroll>
          <AboutSection section={aboutSection} />
        </RevealOnScroll>

        <RevealOnScroll>
          <ProjectsSection projects={projects} />
        </RevealOnScroll>

        <RevealOnScroll>
          <SkillsSection skills={skills} />
        </RevealOnScroll>

        <RevealOnScroll>
          <EducationSection education={education} />
        </RevealOnScroll>

        <RevealOnScroll>
          <ExperienceSection experiences={experience} />
        </RevealOnScroll>

        <RevealOnScroll>
          <CertificationsSection certifications={certifications} />
        </RevealOnScroll>

        <RevealOnScroll>
          <AchievementsSection achievements={achievements} />
        </RevealOnScroll>

        <RevealOnScroll>
          <ResumeSection resumes={resumes} />
        </RevealOnScroll>

        <RevealOnScroll>
          <ContactSection contact={contact} />
        </RevealOnScroll>
      </main>

      <SiteFooter contact={contact} name={heroName} />
    </div>
  );
}

export default PortfolioPage;