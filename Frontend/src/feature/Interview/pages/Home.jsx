
import '../style/Home.scss';
import '../style/loading.scss';

import { useInterview } from '../Hooks/useInterview';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';

const Home = () => {

    const {generateReport,reports,getAllReports} = useInterview();

    const [jobDescription, setJobDescription] = useState('');
    const [selfDescription, setSelfDescription] = useState('');

    const [isGenerating, setIsGenerating] = useState(false);
    const [isReportsLoading, setIsReportsLoading] = useState(true);

    // Added state for animated UI
    const [isFormReady, setIsFormReady] = useState(false);

    const resumeInputRef = useRef(null);
    const navigate = useNavigate();


    // Fetch all reports when Home component loads
    useEffect(() => {

        const fetchReports = async () => {

            try {

                await getAllReports();

            } catch (error) {

                console.error('Failed to fetch reports:', error);

            } finally {

                setIsReportsLoading(false);

            }

        };

        fetchReports();

    }, [getAllReports]);


    // Check whether all form fields are completed
    useEffect(() => {

        const resume = resumeInputRef.current?.files?.[0];

        const isReady =
            resume?.type === "application/pdf" &&
            jobDescription.trim().length > 0 &&
            selfDescription.trim().length > 0;

        setIsFormReady(isReady);

    }, [jobDescription, selfDescription]);


    // Handle resume upload
    const handleResumeChange = (e) => {

        const resume = e.target.files?.[0];

        const isReady =
            resume?.type === "application/pdf" &&
            jobDescription.trim().length > 0 &&
            selfDescription.trim().length > 0;

        setIsFormReady(isReady);

    };


    // Generate Interview Report
    const GenerateReportButton = async () => {

        const resume = resumeInputRef.current?.files?.[0];

        if (!resume) {
            alert("Please upload your resume PDF.");
            return;
        }

        if (resume.type !== "application/pdf") {
            alert("Only PDF files are supported.");
            return;
        }

        if (!jobDescription.trim()) {
            alert("Please enter the job description.");
            return;
        }

        if (!selfDescription.trim()) {
            alert("Please tell us about yourself.");
            return;
        }

        try {

            setIsGenerating(true);

            const data = await generateReport({
                jobDescription,
                selfDescription,
                resume
            });

            if (!data?._id) {
                throw new Error('Interview report ID not found');
            }

            // Refresh reports list
            await getAllReports();

            // Navigate to generated report
            navigate(`/interview/report/${data._id}`);

        } catch (error) {

            console.error(
                'Failed to generate report:',
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                error.message ||
                'Failed to generate interview report.'
            );

        } finally {

            setIsGenerating(false);

        }

    };


    // Format report date
    const formatDate = (date) => {

        if (!date) return 'Date unavailable';

        return new Date(date).toLocaleDateString();

    };


    


    return (

        <main className="home">

            {/* AI Report Generation Animation */}
            {isGenerating && (

                <div className="generating-overlay">

                    <div className="generating-card">

                        <div className="ai-loader">

                           <div className="ai-loader-ring"></div>

                   <div className="ai-loader-inner">
                        <span>AI</span>
                    </div>

                </div>

                <h2>Creating Your Interview Report</h2>

                <p className="generating-description">
                    Our AI is analyzing your resume and preparing
                    personalized interview questions.
               </p>

            <div className="generation-steps">

            <div className="generation-step completed">
                <span className="step-icon">✓</span>
                <span>Resume uploaded successfully</span>
            </div>

            <div className="generation-step active">
                <span className="step-spinner"></span>
                <span>Analyzing your skills and experience</span>
            </div>

            <div className="generation-step">
                <span className="step-icon">3</span>
                <span>Generating interview questions</span>
            </div>

            <div className="generation-step">
                <span className="step-icon">4</span>
                <span>Preparing your learning roadmap</span>
            </div>

            </div>

            <div className="generating-footer">
            <span className="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </span>

            Please wait while AI works its magic...
           </div>

        </div>

        </div>

        )}

            {/* Home Header */}
            <div className="home-header">

                <h1>AI Interview Report Generator</h1>

                <p>
                    Prepare smarter. Practice better. Get interview-ready.
                </p>

            </div>


            {/* Report Generation Form */}
            <div className="home-container">

                <div className="left">

                    <div className="section-heading">

                        <h2>Job Description</h2>

                        <p>
                            Paste the job description you are applying for.
                        </p>

                    </div>

                    <textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        id="jobDescription"
                        name="jobDescription"
                        placeholder="Enter your job description here..."
                    />

                </div>


                <div className="right">

                    <div className="input-group">

                        <label htmlFor="resume">
                            Upload your resume
                        </label>

                        <input
                            ref={resumeInputRef}
                            type="file"
                            name="resume"
                            id="resume"
                            accept=".pdf,application/pdf"
                            onChange={handleResumeChange}
                        />

                        <small>
                            Only PDF files are supported.
                        </small>

                    </div>


                    <div className="input-group">

                        <label htmlFor="selfDescription">
                            Tell us about yourself
                        </label>

                        <textarea
                            value={selfDescription}
                            onChange={(e) => setSelfDescription(e.target.value)}
                            name="selfDescription"
                            id="selfDescription"
                            placeholder="Introduce yourself, describe your experience, technical skills, projects and strengths..."
                        />

                    </div>


                    {/* Animated Form Ready UI */}
                    {isFormReady && (

                        <div className="form-ready">

                            <div className="ready-icon">
                                <span>✓</span>
                            </div>

                            <div className="ready-content">

                                <h4>Everything looks good!</h4>

                                <p>
                                    Your resume and information are ready.
                                    You can now generate your interview report.
                                </p>

                                <div className="ready-tags">
                                    <span>✓ Resume</span>
                                    <span>✓ Job Description</span>
                                    <span>✓ About Yourself</span>
                                </div>

                            </div>

                        </div>

                    )}


                    <button
                        onClick={GenerateReportButton}
                        className="button primary-button"
                        disabled={isGenerating}
                    >

                        {isGenerating
                            ? 'Generating Report...'
                            : 'Generate Interview Report'
                        }

                        {!isGenerating && <span>→</span>}

                    </button>

                </div>

            </div>


            {/* Recent Reports List */}
            <section className="recent-reports">

                <h2>My Recent Interview Reports</h2>


                {/* Loading State */}
                {isReportsLoading ? (

                    <p className="empty-message">
                        Loading your interview reports...
                    </p>

                ) : reports?.length > 0 ? (

                    <ul className="report-list">

                        {reports.map((report) => (

                            <li
                                key={report._id}
                                className="report--item"
                                onClick={() =>
                                    navigate(`/interview/report/${report._id}`)
                                }
                            >

                                <h3>
                                    {report.title || "Untitled position"}
                                </h3>

                                <p className="report-meta">
                                    Generated on {formatDate(report.createdAt)}
                                </p>

                            </li>

                        ))}

                    </ul>

                ) : (

                    <p className="empty-message">
                        You haven't generated any interview reports yet.
                    </p>

                )}

            </section>

        </main>

    );

};

export default Home;

