import { Link } from 'react-router-dom';

function Home() {
    return (
        <div className="home-container">
            <div className="hero-section">
                <h1 className="hero-title">Welcome to MyFullStackApp</h1>
                <p className="hero-subtitle">
                    A modern full-stack application built with React, .NET, and SQL Server
                </p>
                <div className="tech-stack">
                    <div className="tech-card">
                        <h3>⚛️ React</h3>
                        <p>Modern UI with Vite</p>
                    </div>
                    <div className="tech-card">
                        <h3>🔷 .NET</h3>
                        <p>Powerful Web API</p>
                    </div>
                    <div className="tech-card">
                        <h3>🗄️ SQL Server</h3>
                        <p>Reliable Database</p>
                    </div>
                </div>
                <Link to="/samples" className="cta-button">
                    View Sample Data
                </Link>
            </div>
        </div>
    );
}

export default Home;
