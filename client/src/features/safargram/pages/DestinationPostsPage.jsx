import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";
import { getDestination, getDestinationPosts } from "../api";
import PagedPostGrid from "../components/PagedPostGrid";
import SafarLayout from "../components/SafarLayout";
import "../safargram.scss";

const DestinationPostsPage = () => {
  const { id } = useParams();
  const [name, setName] = useState("");

  useEffect(() => {
    let alive = true;
    setName("");
    getDestination(id)
      .then((d) => alive && setName(d?.name || ""))
      .catch(() => {}); // the title is cosmetic; the grid still works
    return () => {
      alive = false;
    };
  }, [id]);

  return (
    <SafarLayout grid>
      <div className="sg-title">
        <Link to="/safargram" className="sn-iconbtn" aria-label="Back to the feed">
          <ArrowLeft size={22} />
        </Link>
        <h1><MapPin size={24} aria-hidden="true" /> {name || "Destination"}</h1>
        <Link to={`/destinations/${id}`} className="sn-link">View destination</Link>
      </div>
      <PagedPostGrid
        fetchPage={(cursor) => getDestinationPosts(id, cursor)}
        deps={[id]}
        emptyText="No traveller posts here yet. Be the first!"
      />
    </SafarLayout>
  );
};

export default DestinationPostsPage;
