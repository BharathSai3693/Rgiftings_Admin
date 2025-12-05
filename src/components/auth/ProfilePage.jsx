export function ProfilePage({ navigate, authUser, onLogout }) {
  const isLoggedIn = Boolean(authUser);

  if (!isLoggedIn) {
    return (
      <div className="stacked-columns">
        <section className="panel wide">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Profile</p>
              <h2>Not logged in</h2>
              <p className="muted">Login or create an account to view your profile.</p>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="ghost" onClick={() => navigate('login', null, null, { area: 'shop' })}>
              Login
            </button>
            <button
              type="button"
              className="primary"
              onClick={() => navigate('register', null, null, { area: 'shop' })}
            >
              Register
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="stacked-columns">
      <section className="panel wide">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Profile</p>
            <h2>{authUser.name || 'Account'}</h2>
            <p className="muted">Review your account details.</p>
          </div>
          <div className="form-actions">
            <button className="ghost" type="button" onClick={() => navigate('shop', null, null, { area: 'shop' })}>
              Back to store
            </button>
            <button className="primary" type="button" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
        <div className="form">
          <label>
            <span>Name</span>
            <input type="text" value={authUser.name || ''} disabled />
          </label>
          <label>
            <span>Email</span>
            <input type="email" value={authUser.email || ''} disabled />
          </label>
          <label>
            <span>Phone</span>
            <input type="tel" value={authUser.phone || ''} disabled />
          </label>
        </div>
      </section>
    </div>
  );
}
