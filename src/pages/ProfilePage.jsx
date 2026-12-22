import { useState } from "react";
import { KeyRound, Save, UserCheck } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { extractErrorMessage } from "../utils/formatters";

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const [profile, setProfile] = useState({
    username: user?.username || "",
    email: user?.email || "",
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    currency_symbol: user?.currency_symbol || "₹",
    phone: user?.phone || "",
    bio: user?.bio || "",
    avatar_color: user?.avatar_color || "#6366f1",
  });
  const [pwForm, setPwForm] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [profMsg, setProfMsg] = useState("");
  const [profErr, setProfErr] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfMsg("");
    setProfErr("");
    try {
      const res = await api.patch("/auth/profile/", profile);
      setUser(res.data);
      setProfMsg("Profile updated successfully.");
    } catch (err) {
      setProfErr(extractErrorMessage(err, "Could not update profile."));
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    try {
      await api.post("/auth/change-password/", pwForm);
      setPwMsg("Password updated successfully.");
      setPwForm({ old_password: "", new_password: "", confirm_password: "" });
    } catch (err) {
      setPwErr(extractErrorMessage(err, "Could not change password."));
    }
  };

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Profile Information</h2>
            <p className="card-subtitle">Manage your personal finance preferences</p>
          </div>
          <UserCheck size={18} color="#818cf8" />
        </div>

        {profMsg && <div className="alert-success" style={{ marginBottom: 14 }}>{profMsg}</div>}
        {profErr && <div className="alert-error" style={{ marginBottom: 14 }}>{profErr}</div>}

        <form onSubmit={handleProfileSave} style={{ display: "grid", gap: 14 }}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input
                className="form-control"
                value={profile.first_name}
                onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input
                className="form-control"
                value={profile.last_name}
                onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                className="form-control"
                required
                value={profile.username}
                onChange={(e) => setProfile({ ...profile, username: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                required
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Currency</label>
              <select
                className="form-control"
                value={profile.currency_symbol}
                onChange={(e) => setProfile({ ...profile, currency_symbol: e.target.value })}
              >
                <option value="₹">₹ (INR)</option>
                <option value="$">$ (USD)</option>
                <option value="€">€ (EUR)</option>
                <option value="£">£ (GBP)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                className="form-control"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Avatar Color</label>
              <input
                type="color"
                className="form-control"
                style={{ height: 40, padding: 4 }}
                value={profile.avatar_color}
                onChange={(e) => setProfile({ ...profile, avatar_color: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Bio / Financial Note</label>
            <textarea
              rows={2}
              className="form-control"
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            <Save size={16} />
            <span>Save Profile</span>
          </button>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Security & Password</h2>
            <p className="card-subtitle">Change your vault password regularly</p>
          </div>
          <KeyRound size={18} color="#34d399" />
        </div>

        {pwMsg && <div className="alert-success" style={{ marginBottom: 14 }}>{pwMsg}</div>}
        {pwErr && <div className="alert-error" style={{ marginBottom: 14 }}>{pwErr}</div>}

        <form onSubmit={handlePasswordChange} style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Current Password *</label>
            <input
              type="password"
              required
              className="form-control"
              value={pwForm.old_password}
              onChange={(e) => setPwForm({ ...pwForm, old_password: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password * (min 8 chars)</label>
            <input
              type="password"
              minLength={8}
              required
              className="form-control"
              value={pwForm.new_password}
              onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password *</label>
            <input
              type="password"
              minLength={8}
              required
              className="form-control"
              value={pwForm.confirm_password}
              onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-emerald">
            <KeyRound size={16} />
            <span>Update Password</span>
          </button>
        </form>
      </div>
    </div>
  );
}
