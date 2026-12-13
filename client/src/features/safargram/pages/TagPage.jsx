import React from "react";
import { useParams } from "react-router-dom";
import Scene from "../../../Components/Scene/Scene";
import { getHashtagPosts } from "../api";
import Back from "../components/Back";
import PagedPostGrid from "../components/PagedPostGrid";
import SafarLayout from "../components/SafarLayout";
import "../safargram.scss";

const TagPage = () => {
  const { tag } = useParams();
  return (
    <SafarLayout grid scene={<Scene size="low" title={`#${tag}`} crumbs={<Back />} />}>
      <PagedPostGrid
        fetchPage={(cursor) => getHashtagPosts(tag, cursor)}
        deps={[tag]}
        emptyText={`No posts with #${tag} yet.`}
      />
    </SafarLayout>
  );
};

export default TagPage;
