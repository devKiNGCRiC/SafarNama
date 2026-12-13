import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Scene from "../../../Components/Scene/Scene";
import { getDestination, getDestinationPosts } from "../api";
import Back from "../components/Back";
import PagedPostGrid from "../components/PagedPostGrid";
import SafarLayout from "../components/SafarLayout";
import "../safargram.scss";

const DestinationPostsPage = () => {
  const { id } = useParams();
  const [place, setPlace] = useState(null);

  useEffect(() => {
    let alive = true;
    setPlace(null);
    getDestination(id)
      .then((d) => alive && setPlace(d))
      .catch(() => {}); // the title is cosmetic; the grid still works
    return () => {
      alive = false;
    };
  }, [id]);

  return (
    <SafarLayout
      grid
      scene={
        <Scene
          photos={place?.images?.slice(0, 1)}
          size="low"
          title={place?.name || "Destination"}
          crumbs={<Back />}
          action={
            <Link to={`/destinations/${id}`} className="sn-btn yellow">
              Plan a visit
            </Link>
          }
        >
          <p>Photos and videos travellers took here.</p>
        </Scene>
      }
    >
      <PagedPostGrid
        fetchPage={(cursor) => getDestinationPosts(id, cursor)}
        deps={[id]}
        emptyText="No traveller posts here yet. Be the first!"
      />
    </SafarLayout>
  );
};

export default DestinationPostsPage;
