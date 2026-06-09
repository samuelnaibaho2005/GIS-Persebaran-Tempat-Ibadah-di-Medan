import { useNavigate } from 'react-router-dom';
import { MapPin, Globe, Code, Layers, Compass, ExternalLink, ShieldCheck, Zap, Navigation, ArrowRight } from 'lucide-react';
import './LandingPage.css';
import meImg from './assets/me.jpg';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <div className="glow-effect"></div>
      
      <header className="lp-header">
        <div className="logo">
          <Globe className="text-primary" size={28} />
          <span>GIS Ibadah</span>
        </div>
        <a 
          href="https://github.com/samuelnaibaho2005" 
          target="_blank" 
          rel="noopener noreferrer"
          className="developer-badge"
        >
          <Code size={16} />
          <div className="dev-info">
            <span className="dev-name">Samuel Nikolas Naibaho</span>
            <span className="dev-nim">NIM 2305181036</span>
          </div>
        </a>
      </header>

      <main className="lp-main">
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <div className="badge-pill">
              <Compass size={14} />
              <span>Eksplorasi Kota Medan</span>
            </div>
            
            <h1 className="hero-title">
              Temukan <span>Kedamaian</span><br />
              Di Sekitar Anda
            </h1>
            
            <p className="hero-subtitle">
              Akses informasi persebaran tempat ibadah di Kota Medan dengan mudah. 
              Temukan fasilitas terdekat, rute tercepat, dan statistik komprehensif dalam satu platform modern.
            </p>

            <button className="cta-button" onClick={() => navigate('/map')}>
              Eksplorasi Peta Sekarang
              <ExternalLink size={20} className="ml-2" />
            </button>
          </div>

          <div className="hero-visual">
            <div className="visual-wrapper">
              <img 
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                alt="Peta Interaktif 3D" 
                className="hero-image"
              />
              <div className="floating-card fc-1">
                <div className="fc-icon bg-islam"><MapPin size={16} /></div>
                <div className="fc-text">
                  <strong>Masjid Raya</strong>
                  <span>1.2 km dari Anda</span>
                </div>
              </div>
              <div className="floating-card fc-2">
                <div className="fc-icon bg-kristen"><MapPin size={16} /></div>
                <div className="fc-text">
                  <strong>Gereja HKBP</strong>
                  <span>2.5 km dari Anda</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Fitur Unggulan Section */}
        <section className="features-section">
          <div className="section-header">
            <h2>Fitur Unggulan</h2>
            <p>Membantu Anda menemukan informasi yang tepat dengan cepat dan akurat.</p>
          </div>
          <div className="features-grid-3">
            <div className="feature-card">
              <div className="fc-icon-wrap"><Navigation size={24} /></div>
              <h3>Pencarian Radius</h3>
              <p>Temukan tempat ibadah dengan cepat di sekitar lokasi Anda dalam radius yang dapat disesuaikan.</p>
            </div>
            <div className="feature-card">
              <div className="fc-icon-wrap"><Layers size={24} /></div>
              <h3>Data Komprehensif</h3>
              <p>Informasi detail mulai dari kapasitas, fasilitas pendukung, hingga kondisi bangunan.</p>
            </div>
            <div className="feature-card">
              <div className="fc-icon-wrap"><Zap size={24} /></div>
              <h3>Real-time Filtering</h3>
              <p>Saring pencarian berdasarkan agama, kecamatan, atau kondisi bangunan secara instan.</p>
            </div>
          </div>
        </section>

        {/* Developer Biodata Section */}
        <section className="biodata-section">
          <div className="bio-card">
            <div className="bio-image-wrapper">
              <img src={meImg} alt="Samuel Nikolas Naibaho" className="bio-image" />
              <div className="bio-glow"></div>
            </div>
            <div className="bio-content">
              <div className="bio-tag">Developer</div>
              <h2>Samuel Nikolas Naibaho</h2>
              <h3 className="bio-role">Software Engineer</h3>
              <p className="bio-desc">
                Mahasiswa Politeknik Negeri Medan<br />
                NIM: 2305181036
              </p>
              <p className="bio-text">
                Proyek Web GIS (Geographic Information System) ini dikembangkan untuk memudahkan masyarakat dalam mencari dan memvisualisasikan persebaran tempat ibadah di wilayah Kota Medan menggunakan teknologi web modern.
              </p>
              <a href="https://github.com/samuelnaibaho2005" target="_blank" rel="noopener noreferrer" className="bio-link">
                Lihat Profil GitHub <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="lp-footer">
        <p>&copy; {new Date().getFullYear()} GIS Ibadah Kota Medan. All rights reserved.</p>
      </footer>
    </div>
  );
}
