import { useState, useEffect } from "react";
import "../style/Interview.scss";
import { useInterview } from "../Hooks/useInterview";
import { useParams } from "react-router";

function Interview() {

    const { interviewId } = useParams();

    const { report, getReportById, loading , getResumePdf } = useInterview();

    const [activeTab, setActiveTab] = useState("technical");
    const [error, setError] = useState("");

    const [isDownloading, setIsDownloading] = useState(false);



    // Fetch report when component loads
    useEffect(() => {

        if (!interviewId) return;

        setError("");

        getReportById(interviewId)
            .catch((err) => {
                console.error("Failed to fetch interview report:", err);
                setError(err.response?.data?.message || "Unable to load interview report.");
            });

    }, [interviewId]);//interviewId, getReportById


    // download resume pdf button
    const handleDownloadResume = async () => {
        
        try {
            setIsDownloading(true);
    
            await getResumePdf({ interviewId });
    
        } catch (error) {
            console.error("Resume download failed:", error);
    
            alert(
                error.response?.data?.message ||
                "Unable to download resume PDF. Please try again."
            );
    
        } finally {
            setIsDownloading(false);
        }
    };


    // Extract report data
    const {
        matchingScore = 0,
        technicalQuestions = [],
        behavioralQuestions = [],
        skillGaps = [],
        preparationPlan = []
    } = report || {};


    // Sidebar menu
    const menuItems = [
        { id: "technical", label: "Technical Questions" },
        { id: "behavioral", label: "Behavioral Questions" },
        { id: "roadmap", label: "Road Map" }
    ];


    // Render questions
    const renderQuestions = (questions) => {

        if (!Array.isArray(questions) || questions.length === 0) {
            return (
                <p className="empty-message">
                    No questions available.
                </p>
            );
        }

        return questions.map((item, index) => (

            <div className="question-card" key={index}>

                <div className="question-number">
                    Question {index + 1}
                </div>

                <h3>{item.question}</h3>

                <div className="question-detail">
                    <h4>Suggested Answer</h4>
                    <p>{item.answer}</p>
                </div>

                <div className="question-detail intention">
                    <h4>Interviewer's Intention</h4>
                    <p>{item.intention}</p>
                </div>

            </div>

        ));
    };


    // Render preparation roadmap
    const renderRoadmap = () => {

        if (!Array.isArray(preparationPlan) || preparationPlan.length === 0) {
            return (
                <p className="empty-message">
                    No preparation plan available.
                </p>
            );
        }

        return preparationPlan.map((item, index) => (

            <div className="roadmap-card" key={index}>

                <div className="roadmap-day">
                    <span>DAY</span>
                    <strong>{item.day}</strong>
                </div>

                <div className="roadmap-content">

                    <h3>{item.focus}</h3>

                    <ul>
                        {Array.isArray(item.task) &&
                            item.task.map((task, taskIndex) => (
                                <li key={taskIndex}>{task}</li>
                            ))
                        }
                    </ul>

                </div>

            </div>

        ));
    };


    // Loading state
    if (loading) {
        return (
            <div className="interview-loading">
                <div className="empty-message">
                    <h2>Generating your report view...</h2>
                    <p>Please wait while we fetch your interview report.</p>
                </div>
            </div>
        );
    }


    // Error state
    if (error) {
        return (
            <div className="interview-container">
                <div className="empty-message">
                    <h2>Something went wrong!</h2>
                    <p>{error}</p>
                </div>
            </div>
        );
    }


    // Empty report state
    if (!report) {
        return (
            <div className="interview-container">
                <div className="empty-message">
                    <h2>No interview report found.</h2>
                </div>
            </div>
        );
    }


    return (

        <div className="interview-container">

            {/* Left Sidebar */}
            <aside className="interview-sidebar">

                <h2>Interview Report</h2>

                <nav>
                    {menuItems.map((item) => (

                        <button
                            key={item.id}
                            className={`interview-nav-item ${
                                activeTab === item.id ? "active" : ""
                            }`}
                            onClick={() => setActiveTab(item.id)}
                        >
                            {item.label}
                        </button>

                    ))}
                </nav>

                {/* button for download resume */}
                <button
                    className="download-resume-btn"
                    onClick={handleDownloadResume}
                    disabled={isDownloading}
                >
                  <span>↓</span>

                 {
                 isDownloading ? "Generating PDF..." : "Download Resume PDF"
                 }
                </button>

            </aside>


            {/* Main Content */}
            <main className="interview-main">

                {/* Matching Score */}
                <div className="matching-score-card">

                    <div>
                        <span>Resume Matching Score</span>
                        <h2>{matchingScore}%</h2>
                    </div>

                    <div className="score-progress">

                        <div
                            className="score-progress-fill"
                            style={{
                                width: `${Math.min(
                                    100,
                                    Math.max(0, Number(matchingScore) || 0)
                                )}%`
                            }}
                        />

                    </div>

                </div>


                {/* Technical Questions */}
                {activeTab === "technical" && (

                    <section className="interview-section">

                        <div className="section-heading">
                            <h2>Technical Questions</h2>

                            <p>
                                Technical questions based on your resume
                                and job description.
                            </p>
                        </div>

                        {renderQuestions(technicalQuestions)}

                    </section>

                )}


                {/* Behavioral Questions */}
                {activeTab === "behavioral" && (

                    <section className="interview-section">

                        <div className="section-heading">
                            <h2>Behavioral Questions</h2>

                            <p>
                                Prepare for questions about your experience,
                                teamwork and problem-solving.
                            </p>
                        </div>

                        {renderQuestions(behavioralQuestions)}

                    </section>

                )}


                {/* Preparation Roadmap */}
                {activeTab === "roadmap" && (

                    <section className="interview-section">

                        <div className="section-heading">
                            <h2>Preparation Road Map</h2>

                            <p>
                                Follow this preparation plan to improve
                                your interview readiness.
                            </p>
                        </div>

                        {renderRoadmap()}

                    </section>

                )}

            </main>


            {/* Right Sidebar - Skill Gaps */}
            <aside className="interview-skills">

                <h2>Skill Gaps</h2>

                <p className="skills-description">
                    Skills you need to improve.
                </p>

                <div className="skill-list">

                    {Array.isArray(skillGaps) && skillGaps.length > 0 ? (

                        skillGaps.map((item, index) => (

                            <div className="skill-item" key={index}>

                                <span className="skill-name">
                                    {item.skill}
                                </span>

                                <span
                                    className={`severity-badge ${
                                        item.severity?.toLowerCase() || ""
                                    }`}
                                >
                                    {item.severity}
                                </span>

                            </div>

                        ))

                    ) : (

                        <p className="empty-message">
                            No skill gaps found.
                        </p>

                    )}

                </div>

            </aside>

        </div>

    );

}

export default Interview;
