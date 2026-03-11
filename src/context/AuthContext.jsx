import { createContext, useContext, useState, useEffect } from 'react';
import {
  CognitoUserPool,
  CognitoUser,
  CognitoUserAttribute,
} from 'amazon-cognito-identity-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AWS_CONFIG } from '../config/aws';
import { baristaAPI } from '../services/api';

const { userPoolId, clientId } = AWS_CONFIG.cognito;
const region = AWS_CONFIG.region;
const COGNITO_ENDPOINT = `https://cognito-idp.${region}.amazonaws.com/`;
const TOKENS_KEY = '@barista_tokens';

const userPool = new CognitoUserPool({
  UserPoolId: userPoolId,
  ClientId:   clientId,
  Storage:    AsyncStorage,
});

const AuthContext = createContext(null);

// Decode a JWT payload without verification (safe for reading claims)
function _decodeJwt(token) {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return {};
  }
}

function _profileFromClaims(claims) {
  return {
    sub:       claims.sub        ?? '',
    email:     claims.email      ?? '',
    role:      claims['custom:role']       ?? '',
    firstName: claims['custom:first_name'] ?? '',
    lastName:  claims['custom:last_name']  ?? '',
  };
}

export function AuthProvider({ children }) {
  const [profile, setProfile]                   = useState(null);
  const [baristaProfile, setBaristaProfile]     = useState(null);
  const [idToken, setIdToken]                   = useState(null);
  const [loading, setLoading]                   = useState(true);

  // Restore session on app launch
  useEffect(() => {
    AsyncStorage.getItem(TOKENS_KEY)
      .then((raw) => {
        if (!raw) return;
        const { idToken: stored } = JSON.parse(raw);
        const claims = _decodeJwt(stored);
        // Check expiry
        if (claims.exp && claims.exp * 1000 < Date.now()) return;
        setIdToken(stored);
        const p = _profileFromClaims(claims);
        setProfile(p);
        if (p.role === 'barista') {
          baristaAPI.getMe()
            .then((res) => setBaristaProfile(res.data))
            .catch(() => setBaristaProfile(null));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // ── Register (uses Cognito SDK — no SRP, just HTTP sign-up) ──────────────
  async function register({ email, password, firstName, lastName, role }) {
    return new Promise((resolve, reject) => {
      const attrs = [
        new CognitoUserAttribute({ Name: 'email',             Value: email }),
        new CognitoUserAttribute({ Name: 'custom:role',        Value: role }),
        new CognitoUserAttribute({ Name: 'custom:first_name',  Value: firstName }),
        new CognitoUserAttribute({ Name: 'custom:last_name',   Value: lastName }),
      ];
      userPool.signUp(email, password, attrs, null, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  }

  // ── Confirm email ─────────────────────────────────────────────────────────
  async function confirmEmail({ email, code }) {
    return new Promise((resolve, reject) => {
      const cognitoUser = new CognitoUser({ Username: email, Pool: userPool });
      cognitoUser.confirmRegistration(code, true, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  }

  // ── Login via USER_PASSWORD_AUTH (no SRP, no crypto) ─────────────────────
  async function login({ email, password }) {
    const res = await fetch(COGNITO_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type':  'application/x-amz-json-1.1',
        'X-Amz-Target':  'AWSCognitoIdentityProviderService.InitiateAuth',
      },
      body: JSON.stringify({
        AuthFlow:       'USER_PASSWORD_AUTH',
        ClientId:       clientId,
        AuthParameters: { USERNAME: email, PASSWORD: password },
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.__type || 'Login failed');

    const token = data.AuthenticationResult.IdToken;
    await AsyncStorage.setItem(TOKENS_KEY, JSON.stringify({
      idToken:      token,
      accessToken:  data.AuthenticationResult.AccessToken,
      refreshToken: data.AuthenticationResult.RefreshToken,
    }));

    setIdToken(token);
    const claims = _decodeJwt(token);
    const p = _profileFromClaims(claims);
    setProfile(p);

    if (p.role === 'barista') {
      baristaAPI.getMe()
        .then((r) => setBaristaProfile(r.data))
        .catch(() => setBaristaProfile(null));
    }
  }

  // ── Logout ────────────────────────────────────────────────────────────────
  async function logout() {
    await AsyncStorage.removeItem(TOKENS_KEY);
    setIdToken(null);
    setProfile(null);
    setBaristaProfile(null);
  }

  // ── Get current JWT (for API calls) ──────────────────────────────────────
  async function getToken() {
    if (idToken) return idToken;
    const raw = await AsyncStorage.getItem(TOKENS_KEY);
    if (!raw) throw new Error('Not logged in');
    return JSON.parse(raw).idToken;
  }

  return (
    <AuthContext.Provider value={{ profile, baristaProfile, setBaristaProfile, loading, register, confirmEmail, login, logout, getToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
