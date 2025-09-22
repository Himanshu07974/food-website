import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function PartnerRegister() {
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.name.value;
    const email = form.email.value;
    const password = form.password.value;
    const phone = form.phone.value;
    const contactName = form.contactName.value;
    const address = form.address.value;

    try {
      const res = await axios.post(
        "http://localhost:3000/api/auth/food-partner/register",
        {
          name,
          email,
          password,
          phone,
          contactName,
          address,
        },
        { withCredentials: true }
      );
      console.log("✅ Food-Partner Registered:", res.data);
      navigate("/create-food");
      alert("Food-Partner registered successfully!");
    } catch (error) {
      console.error(
        "❌ Registration error:",
        error.response?.data || error.message
      );
      alert("Error registering partner");
    }
  };

  return (
    <div className="card-wrap">
      <div className="card" role="region" aria-label="Partner sign up">
        <h2 className="h-title">Partner sign up</h2>
        <div className="h-sub">Grow your business with our platform.</div>

        <div className="switch-line">
          <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}>
            Switch:
          </span>
          <a href="/user/register">User</a>
          <span style={{ color: "rgba(255,255,255,0.45)" }}> | </span>
          <a href="/food-partner/register">Food partner</a>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label className="label">Business name</label>
            {/* ✅ added name */}
            <input className="input" name="name" placeholder="Tasty Bites" required />
          </div>

          <div className="row" style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label className="label">Contact name</label>
              {/* ✅ added name */}
              <input className="input" name="contactName" placeholder="Jane Doe" required />
            </div>
            <div style={{ width: 160 }}>
              <label className="label">Phone</label>
              {/* ✅ added name */}
              <input
                className="input"
                name="phone"
                type="tel"
                placeholder="+1 555 123 4567"
                required
              />
            </div>
          </div>

          <div className="field">
            <label className="label">Email</label>
            {/* ✅ added name */}
            <input
              className="input"
              name="email"
              type="email"
              placeholder="business@example.com"
              required
            />
          </div>

          <div className="field">
            <label className="label">Password</label>
            {/* ✅ added name */}
            <input
              className="input"
              name="password"
              type="password"
              placeholder="Create password"
              required
            />
          </div>

          <div className="field">
            <label className="label">Address</label>
            {/* ✅ added name */}
            <input className="input" name="address" placeholder="123 Market Street" required />
            <div className="helper">
              Full address helps customers find you faster.
            </div>
          </div>

          <div className="actions" style={{ marginTop: 12 }}>
            <button className="btn btn-primary" type="submit">
              Create Partner Account
            </button>
            <button className="btn btn-ghost" type="button">
              Sign in
            </button>
          </div>

          <div className="card-foot" style={{ marginTop: 12 }}>
            Already a partner?{" "}
            <a href="/food-partner/login" className="link">
              Sign in
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
