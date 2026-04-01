import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import "../styles/profile.css"; // Reuse profile styles

export default function PublicProfilePage() {
    const { displayName } = useParams();
    const { user: currentUser } = useAuth();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isFollowing, setIsFollowing] = useState(false);

    useEffect(() => {
        const fetchPublicProfile = async () => {
            try {
                setLoading(true);
                const { data } = await apiClient.get(`/api/users/profile/${displayName}`);
                setProfile(data.profile);

                // If logged in, check if we follow them
                if (currentUser) {
                    const followingRes = await apiClient.get(`/api/users/${currentUser.userId}/following`);
                    const followingList = followingRes.data.following || [];
                    setIsFollowing(followingList.some(f => f.userId === data.profile.userId));
                }

            } catch (err) {
                setError(err.response?.data?.message || "User not found.");
            } finally {
                setLoading(false);
            }
        };

        if (displayName) fetchPublicProfile();
    }, [displayName, currentUser]);

    const handleFollowToggle = async () => {
        if (!currentUser) return alert("You must be logged in to follow users.");
        if (!profile) return;

        // Optimistic UI Update
        const previousIsFollowing = isFollowing;
        const previousFollowerCount = profile.followerCount;

        setIsFollowing(!previousIsFollowing);
        setProfile(prev => ({
            ...prev,
            followerCount: previousIsFollowing ? prev.followerCount - 1 : prev.followerCount + 1
        }));

        try {
            if (previousIsFollowing) {
                await apiClient.post(`/api/users/${profile.userId}/unfollow`);
            } else {
                await apiClient.post(`/api/users/${profile.userId}/follow`);
            }
        } catch (err) {
            // Revert state if the network request fails
            setIsFollowing(previousIsFollowing);
            setProfile(prev => ({ ...prev, followerCount: previousFollowerCount }));
            alert(err.response?.data?.message || "Failed to toggle follow.");
        }
    };

    const getApiBaseUrl = () => import.meta.env.VITE_API_URL || "";

    if (loading) return <div className="quiz-container"><div className="text-muted" style={{ textAlign: 'center', padding: 'var(--space-6)' }}>Loading...</div></div>;
    if (error) return <div className="quiz-container"><div className="premium-card text-danger">{error}</div></div>;
    if (!profile) return null;

    const isSelf = currentUser?.userId === profile.userId;

    return (
        <div className="quiz-container" style={{ maxWidth: '700px' }}>
            <div className="premium-card" style={{ padding: 'var(--space-5)', textAlign: 'center', position: 'relative' }}>

                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--space-4)' }}>
                    {profile.profilePictureUrl ? (
                        <img
                            src={`${getApiBaseUrl()}${profile.profilePictureUrl}`}
                            alt="Avatar"
                            style={{
                                width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                            }}
                        />
                    ) : (
                        <div style={{
                            width: '100px', height: '100px', borderRadius: '50%',
                            backgroundColor: 'var(--accent)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontSize: '36px', fontWeight: 'bold',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                        }}>
                            {profile.displayName.charAt(0).toUpperCase()}
                        </div>
                    )}
                </div>

                <h1 className="text-h1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', margin: 0 }}>
                    {profile.displayName}
                    {profile.isVerified && (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#1da1f2' }}>
                            <path d="M22 11.08V12a10 10 10 0 1 1-5.93-9.14"></path>
                            <polyline points="22 4 12 14.01 9 11.01"></polyline>
                        </svg>
                    )}
                </h1>

                <p className="text-muted" style={{ marginTop: '4px', fontStyle: 'italic' }}>
                    Joined {new Date(profile.joinedAt).toLocaleDateString()}
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-5)', margin: 'var(--space-5) 0' }}>
                    <div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{profile.followerCount}</div>
                        <div className="text-muted" style={{ fontSize: '12px', textTransform: 'uppercase' }}>Followers</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{profile.followingCount}</div>
                        <div className="text-muted" style={{ fontSize: '12px', textTransform: 'uppercase' }}>Following</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--accent)' }}>{profile.reputationScore}</div>
                        <div className="text-muted" style={{ fontSize: '12px', textTransform: 'uppercase' }}>Reputation</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{profile.lifetimeAura}</div>
                        <div className="text-muted" style={{ fontSize: '12px', textTransform: 'uppercase' }}>Lifetime Aura</div>
                    </div>
                </div>

                {!isSelf && (
                    <button
                        className={`premium-btn ${isFollowing ? 'premium-btn-outline' : ''}`}
                        onClick={handleFollowToggle}
                        style={{ width: '200px', margin: '0 auto' }}
                    >
                        {isFollowing ? "Following" : "Follow"}
                    </button>
                )}
            </div>
        </div>
    );
}
