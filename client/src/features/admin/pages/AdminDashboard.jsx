import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck, BookOpen, CalendarDays, Camera, Compass, Flag, Image, Mail, MapPin, MessagesSquare, Newspaper, PenLine,
  UserPlus, Users, UserX,
} from "lucide-react";
import Avatar from "../../../Components/common/Avatar";
import AdminLayout from "../components/AdminLayout";
import { getAudit, getOverview } from "../api";
import { auditSentence } from "../utils/adminFormat";
import { timeAgo } from "../../safargram/utils/timeAgo";

const Stat = ({ icon: Icon, label, value, to, className = "" }) => {
  const inner = (
    <>
      <span className="ad-icon">
        <Icon size={22} aria-hidden="true" />
      </span>
      <b>{value ?? "–"}</b>
      <span>{label}</span>
    </>
  );
  return to ? (
    <Link to={to} className={`ad-stat ${className}`}>
      {inner}
    </Link>
  ) : (
    <div className={`ad-stat ${className}`}>{inner}</div>
  );
};

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [audit, setAudit] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    getOverview()
      .then((r) => alive && setData(r.data))
      .catch(() => alive && setError("Could not load the overview."));
    getAudit().then((r) => alive && setAudit(r.data)).catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const c = data?.counts;

  return (
    <AdminLayout title="Overview">
      {error && <p className="ad-state">{error}</p>}
      {!data && !error && <p className="ad-state">Loading…</p>}
      {data && (
        <>
          <div className="ad-stats three">
            <Stat icon={Flag} label={c.openReports === 1 ? "report to review" : "reports to review"} value={c.openReports} to="/admin/reports" className={c.openReports > 0 ? "alert" : "wall"} />
            <Stat icon={Mail} label={c.messages === 1 ? "message received" : "messages received"} value={c.messages} to="/admin/messages" className="wall" />
            <Stat icon={UserX} label={c.suspendedUsers === 1 ? "suspended account" : "suspended accounts"} value={c.suspendedUsers} to="/admin/users" className="wall" />
          </div>

          <h2>People</h2>
          <div className="ad-stats">
            <Stat icon={Users} label="Members" value={c.users} to="/admin/users" />
            <Stat icon={UserPlus} label="Joined this week" value={c.newUsersThisWeek} />
            <Stat icon={BadgeCheck} label="Email verified" value={c.verifiedUsers} />
            <Stat icon={Newspaper} label="Newsletter readers" value={c.subscribers} />
          </div>

          <h2>On the site</h2>
          <div className="ad-stats">
            <Stat icon={MapPin} label="Destinations" value={c.destinations} to="/admin/destinations" />
            <Stat icon={Compass} label="Tours" value={c.tours} to="/tours" />
            <Stat icon={CalendarDays} label="Events" value={c.events} to="/admin/events" />
            <Stat icon={BookOpen} label="Eco-guides" value={c.guides} to="/admin/eco-guides" />
            <Stat icon={Camera} label="SafarGram posts" value={c.posts} to="/safargram" />
            <Stat icon={PenLine} label="Travel stories" value={c.blogs} to="/blogs" />
            <Stat icon={MessagesSquare} label="Forum threads" value={c.forumThreads} to="/forum" />
            <Stat icon={Image} label="Gallery photos" value={c.galleryPhotos} to="/gallery" />
          </div>

          <div className="ad-columns">
            <section className="sn-panel ad-card">
              <h2>Newest members</h2>
              {data.recentUsers.length === 0 && <p className="ad-muted">No members yet.</p>}
              {data.recentUsers.map((u) => (
                <div key={u._id} className="ad-row">
                  <Avatar user={u} size={38} />
                  <span><Link to={`/profile/${u.username}`}><strong>{u.username}</strong></Link><small>{u.email}</small></span>
                  <small>{timeAgo(u.createdAt)}</small>
                </div>
              ))}
            </section>
            <section className="sn-panel ad-card">
              <h2>Recent admin actions</h2>
              {audit.length === 0 && <p className="ad-muted">Nothing yet.</p>}
              {audit.map((a) => (
                <div key={a._id} className="ad-row">
                  <span>{auditSentence(a)}</span>
                  <small>{timeAgo(a.createdAt)}</small>
                </div>
              ))}
            </section>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
