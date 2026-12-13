import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Pencil, Settings, Share2, UserCheck, UserPlus, MessageCircle } from 'lucide-react';

// The buttons next to the name. Your own profile: Edit + Settings. Someone else's: Follow + Message.
const ProfileActions = ({ isOwnProfile, isFollowing, onFollow, onUnfollow, onEdit, username, isLoading }) => {
    const navigate = useNavigate();

    const share = async () => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}/profile/${username}`);
            toast.success('Profile link copied');
        } catch {
            toast.error('Could not copy the link');
        }
    };

    return (
        <div className="pf-buttons">
            {isOwnProfile ? (
                <>
                    <button type="button" className="sn-btn" onClick={onEdit}>
                        <Pencil size={18} aria-hidden="true" /> Edit profile
                    </button>
                    <Link to="/settings" className="sn-btn ghost">
                        <Settings size={18} aria-hidden="true" /> Settings
                    </Link>
                </>
            ) : (
                <>
                    <button
                        type="button"
                        className={`sn-btn ${isFollowing ? 'ghost' : ''}`}
                        onClick={isFollowing ? onUnfollow : onFollow}
                        disabled={isLoading}
                        aria-pressed={isFollowing}
                    >
                        {isFollowing ? <><UserCheck size={18} aria-hidden="true" /> Following</> : <><UserPlus size={18} aria-hidden="true" /> Follow</>}
                    </button>
                    <button type="button" className="sn-btn ghost" onClick={() => navigate(`/chat/with/${username}`)}>
                        <MessageCircle size={18} aria-hidden="true" /> Message
                    </button>
                </>
            )}
            <button type="button" className="sn-btn ghost pf-share" onClick={share} aria-label="Copy profile link" title="Copy profile link">
                <Share2 size={18} aria-hidden="true" />
            </button>
        </div>
    );
};

export default ProfileActions;
