import React from "react";
import { getSaved } from "../api";
import PagedPostGrid from "./PagedPostGrid";

const ProfileBucketList = () => (
  <PagedPostGrid
    fetchPage={(cursor) => getSaved(cursor)}
    deps={[]}
    emptyText="Your bucket list is empty. Tap “Add to bucket list” on any post."
  />
);

export default ProfileBucketList;
