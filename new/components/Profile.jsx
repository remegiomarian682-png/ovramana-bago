
import { useState } from 'react';
import Notification from './Notification';
import'./Profile.css';

function readProfile() {
    try {
        const savedProfile = JSON.parse(
            localStorage.getItem('deadlineProfile') || 'null'
        );

        if (savedProfile && typeof savedProfile === 'object') {
            return {
                name: savedProfile.name || 'User Name',
                email: savedProfile.email || '',
                role: savedProfile.role || 'Student',
            };
        }
    } catch {
        return {
            name: 'User Name',
            email: '',
            role: 'Student',
        };
    }

    return {
        name: localStorage.getItem('deadlineUser') || 'User Name',
        email: localStorage.getItem('deadlineEmail') || '',
        role: 'Student',
    };
}

function Profile({ tasks = [] }) {
    const [profile, setProfile] = useState(readProfile);
    const [draft, setDraft] = useState(profile);
    const [editing, setEditing] = useState(false);

    function saveProfile(event) {
        event.preventDefault();

        const updatedProfile = {
            ...draft,
            name: draft.name.trim() || 'User Name',
            email: draft.email.trim(),
        };

        localStorage.setItem(
            'deadlineProfile',
            JSON.stringify(updatedProfile)
        );

        localStorage.setItem('deadlineUser', updatedProfile.name);
        localStorage.setItem('deadlineEmail', updatedProfile.email);

        setProfile(updatedProfile);
        setDraft(updatedProfile);
        setEditing(false);

        // Notify the Sidebar that the profile has changed
        window.dispatchEvent(new Event('profileUpdated'));
    }

    function cancelEdit() {
        setDraft(profile);
        setEditing(false);
    }

    return (
        <section className="page profile-section">

            <div className="page-heading">
                <div>
                    <p>ACCOUNT</p>
                    <h2>My Profile</h2>
                </div>
            </div>

            <p className="profile-subtitle">
                Manage your personal information.
            </p>

            <div className="profile-card">

                <div className="profile-avatar">
                    <span>
                        {profile.name.charAt(0).toUpperCase()}
                    </span>
                </div>

                {editing ? (

                    <form className="profile-fields" onSubmit={saveProfile}>

                        <label>
                            Name
                            <input
                                value={draft.name}
                                onChange={(event) =>
                                    setDraft({
                                        ...draft,
                                        name: event.target.value,
                                    })
                                }
                                required
                            />
                        </label>

                        <label>
                            Email
                            <input
                                type="email"
                                value={draft.email}
                                onChange={(event) =>
                                    setDraft({
                                        ...draft,
                                        email: event.target.value,
                                    })
                                }
                            />
                        </label>

                        <label>
                            Role
                            <input
                                value={draft.role}
                                readOnly
                            />
                        </label>

                        <div className="modal-actions">

                            <button
                                className="primary-button"
                                type="submit"
                            >
                                Save profile
                            </button>

                            <button
                                className="secondary-button"
                                type="button"
                                onClick={cancelEdit}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                ) : (

                    <div className="profile-fields">

                        <div>
                            <strong>Name</strong>
                            <p>{profile.name}</p>
                        </div>

                        <div>
                            <strong>Email</strong>
                            <p>{profile.email || 'Not set'}</p>
                        </div>

                        <div>
                            <strong>Role</strong>
                            <p>{profile.role}</p>
                        </div>

                        <button
                            className="primary-button"
                            type="button"
                            onClick={() => setEditing(true)}
                        >
                            Edit profile
                        </button>

                    </div>

                )}

            </div>

            <Notification tasks={tasks} />

        </section>
    );
}

export default Profile;