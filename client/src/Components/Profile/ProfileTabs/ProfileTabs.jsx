import React, { useState } from 'react';
import { Grid, BookOpen, Bookmark, Image, Navigation } from 'lucide-react';

import BlogsGrid from '../Blogs/BlogsGrid';
import ProfileGallery from '../../../features/gallery/components/ProfileGallery';
import SavedItems from '../SavedItems/SavedItems';
import ProfileSafarGrid from '../../../features/safargram/components/ProfileSafarGrid';
import ProfileBucketList from '../../../features/safargram/components/ProfileBucketList';

const SAVED_TABS = [
    { id: 'posts', label: 'Bucket list', icon: Bookmark },
    { id: 'destinations', label: 'Destinations', icon: Navigation }
];

// The tabs under the header: SafarGram posts, blogs, gallery and (only on your own profile) saved.
// (Tours and Achievements are hidden: tours belong to booking, which is switched off, and nothing
// awards achievements yet.)
const ProfileTabs = ({ activeTab, setActiveTab, blogs = [], counts = {}, isOwnProfile, username }) => {
    const [savedTab, setSavedTab] = useState('posts');

    const tabs = [
        { id: 'posts', label: 'SafarGram', icon: Grid, count: counts.posts },
        { id: 'blogs', label: 'Stories', icon: BookOpen, count: counts.blogs ?? blogs.length },
        { id: 'gallery', label: 'Gallery', icon: Image, count: counts.photos },
        ...(isOwnProfile ? [{ id: 'saved', label: 'Saved', icon: Bookmark }] : [])
    ];

    const content = () => {
        switch (activeTab) {
            case 'posts':
                return <ProfileSafarGrid username={username} />;
            case 'blogs':
                return <BlogsGrid blogs={blogs} isOwnProfile={isOwnProfile} />;
            case 'gallery':
                return <ProfileGallery username={username} isOwnProfile={isOwnProfile} />;
            case 'saved':
                return (
                    <div className="pf-saved">
                        <div className="sn-chips">
                            {SAVED_TABS.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    className="sn-chip"
                                    aria-pressed={savedTab === t.id}
                                    onClick={() => setSavedTab(t.id)}
                                >
                                    <t.icon size={16} aria-hidden="true" /> {t.label}
                                </button>
                            ))}
                        </div>
                        {savedTab === 'posts' ? <ProfileBucketList /> : <SavedItems />}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="pf-tabs">
            <div className="pf-tablist" role="tablist">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        <tab.icon size={20} aria-hidden="true" />
                        <span>{tab.label}</span>
                        {tab.count > 0 && <span className="pf-count">{tab.count}</span>}
                    </button>
                ))}
            </div>

            <div className="pf-panel" role="tabpanel">{content()}</div>
        </div>
    );
};

export default ProfileTabs;
