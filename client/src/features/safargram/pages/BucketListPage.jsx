import React from "react";
import Scene from "../../../Components/Scene/Scene";
import { getSaved } from "../api";
import Back from "../components/Back";
import PagedPostGrid from "../components/PagedPostGrid";
import SafarLayout from "../components/SafarLayout";
import "../safargram.scss";

const BucketListPage = () => (
  <SafarLayout
    grid
    scene={
      <Scene photo="paragliding" size="low" title="My bucket list" crumbs={<Back />}>
        <p>Places you saved to see with your own eyes.</p>
      </Scene>
    }
  >
    <PagedPostGrid
      fetchPage={(cursor) => getSaved(cursor)}
      deps={[]}
      emptyText="Your bucket list is empty. Tap “Add to bucket list” on any post."
    />
  </SafarLayout>
);

export default BucketListPage;
