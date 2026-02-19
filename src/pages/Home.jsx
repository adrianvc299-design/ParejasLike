import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';
import Feed from '../components/Feed';
import './Home.css';

export default function Home() {
  return (
    <>
      <TopBar />
      <div className="home-layout">
        <Sidebar />
        <main className="home-main">
          <Feed />
        </main>
      </div>
    </>
  );
}
