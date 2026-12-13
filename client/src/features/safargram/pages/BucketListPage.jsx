import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Bookmark } from "lucide-react";
import { getSaved } from "../api";
import PagedPostGrid from "../components/PagedPostGrid";
import SafarLayout from "../components/SafarLayout";
import "../safargram.scss";

const BucketListPage = () => (
  <SafarLayout grid>
    <div className="sg-title">
      <Link to="/safargram" className="sn-iconbtn" aria-label="Back to the feed">
          <ArrowLeft size={22} />
        </Link>
      <h1><Bookmark size={24} aria-hidden="true" /> My bucket list</h1>
    </div>
    <PagedPostGrid
      fetchPage={(cursor) => getSaved(cursor)}
      deps={[]}
      emptyText="Your bucket list is empty. Tap “Add to bucket list” on any post."
    />
  </SafarLayout>
);

export default BucketListPage;
