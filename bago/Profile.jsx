
import { useEffect, useState } from 'react';
import Notification from './Notification';
import './Profile.css';

function readProfile() {
    try {
        const savedProfile = JSON.parse(
            localStorage.getItem('deadlineProfile') || 'null'
        );

        if (savedProfile && typeof savedProfile === 'object') {
            return {
                name: savedProfile.name || 'User Name',
                email: savedProfile.email || '',
            };
        }
    } catch (error) {
        console.log('Error loading profile:', error);
    }

    return {
        name: localStorage.getItem('deadlineUser') || 'User Name',
        email: localStorage.getItem('deadlineEmail') || '',
    };
}

function Profile({ tasks = [] }) {

    const [profile, setProfile] = useState(readProfile);

    // Reload profile when a user logs in
    useEffect(() => {

        function updateProfile() {
            const updatedProfile = readProfile();
            setProfile(updatedProfile);
        }

        window.addEventListener('profileUpdated', updateProfile);

        return () => {
            window.removeEventListener('profileUpdated', updateProfile);
        };

    }, []);

    return (
        <section className="page profile-section">

            <div className="page-heading">
                <div>
                    <p>ACCOUNT</p>
                    <h2>My Profile</h2>
                </div>
            </div>

            <p className="profile-subtitle">
                View your personal information.
            </p>

            <div className="profile-card">

                <div className="profile-avatar">
                    <span>
                        {profile.name.charAt(0).toUpperCase()}
                    </span>
                </div>

                <div className="profile-fields">

                    <div>
                        <strong>Name</strong>
                        <p>{profile.name}</p>
                    </div>

                    <div>
                        <strong>Email</strong>
                        <p>{profile.email || 'Not set'}</p>
                    </div>

                </div>

            </div>

            <Notification tasks={tasks} />

        </section>
    );
}

export default Profile;
