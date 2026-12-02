import { BrowserRouter, Routes, Route } from "react-router-dom";
import WelcomePage from "./pages/WelcomePage";
import PortfolioPage from "./pages/PortfolioPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminVisitorsPage from "./pages/AdminVisitorsPage";
import AdminMessagesPage from "./pages/AdminMessagesPage";
import AdminCollectionPage from "./components/admin/AdminCollectionPage";
import AdminContactPage from "./pages/AdminContactPage";
import { educationEditor } from "./config/adminEditors/educationEditor";
import { experienceEditor } from "./config/adminEditors/experienceEditor";
import { skillsEditor } from "./config/adminEditors/skillsEditor";
import { achievementsEditor } from "./config/adminEditors/achievementsEditor";
import SingleSectionEditor from "./components/admin/SingleSectionEditor";
import { heroEditor } from "./config/adminEditors/heroEditor";
import { aboutEditor } from "./config/adminEditors/aboutEditor";
import { projectsEditor } from "./config/adminEditors/projectsEditor";
import AdminPdfCollectionPage from "./components/admin/AdminPdfCollectionPage";
import { certificationsEditor } from "./config/adminEditors/certificationsEditor";
import { resumesEditor } from "./config/adminEditors/resumesEditor";
import AdminSectionsPage from "./pages/AdminSectionsPage";
import NotFoundPage from "./pages/NotFoundPage";
import DepthBackground from "./components/common/DepthBackground";

function App() {
  return (
    <BrowserRouter>
      <DepthBackground />
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/visitors" element={<AdminVisitorsPage />} />
        <Route path="/admin/messages" element={<AdminMessagesPage />} />
        <Route
              path="/admin/education"
              element={<AdminCollectionPage config={educationEditor} />}
            />
          <Route
              path="/admin/experience"
              element={<AdminCollectionPage config={experienceEditor} />}
            />
            <Route
                path="/admin/skills"
                element={<AdminCollectionPage config={skillsEditor} />}
              />
              <Route
                path="/admin/achievements"
                element={<AdminCollectionPage config={achievementsEditor} />}
              />
              <Route
                  path="/admin/hero"
                  element={<SingleSectionEditor config={heroEditor} />}
                />
                <Route
                  path="/admin/about"
                  element={<SingleSectionEditor config={aboutEditor} />}
                />
                
                <Route path="/admin/contact" element={<AdminContactPage />} />
                <Route
                  path="/admin/projects"
                  element={<AdminCollectionPage config={projectsEditor} />}
                />
                <Route
                  path="/admin/certifications"
                  element={<AdminPdfCollectionPage config={certificationsEditor} />}
                />
                <Route
                  path="/admin/resume"
                  element={<AdminPdfCollectionPage config={resumesEditor} />}
                />
                <Route path="/admin/sections" element={<AdminSectionsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;