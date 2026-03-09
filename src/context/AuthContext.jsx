import { createContext, useContext, useState, useEffect } from 'react';
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
} from 'amazon-cognito-identity-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AWS_CONFIG } from '../config/aws';

const userPool = new CognitoUserPool({
  UserPoolId: AWS_CONFIG.cognito.userPoolId,
  ClientId:   AWS_CONFIG.cognito.clientId,
  Storage:    AsyncStorage,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);   // Cognito user object
  const [profile, setProfile] = useState(null);   // { sub, email, role, firstName, lastName }
  const [loading, setLoading] = useState(true);

  // Restore session on app launch
  useEffect(() => {
    const cognitoUser = userPool.getCurrentUser();
    if (!cognitoUser) { setLoading(false); return; }

    cognitoUser.getSession((err, session) => {
      if (err || !session.isValid()) { setLoading(false); return; }
      cognitoUser.getUserAttributes((attrErr, attrs) => {
        if (!attrErr) _applyAttributes(cognitoUser, attrs);
        setLoading(false);
      });
    });
  }, []);

  function _applyAttributes(cognitoUser, attrs) {
    const get = (name) => attrs.find((a) => a.Name === name)?.Value ?? '';
    setUser(cognitoUser);
    setProfile({
      sub:       get('sub'),
      email:     get('email'),
      role:      get('custom:role'),
      firstName: get('custom:first_name'),
      lastName:  get('custom:last_name'),
    });
  }

  // ── Register ─────────────────────────────────────────────────────────────
  async function register({ email, password, firstName, lastName, role }) {
    return new Promise((resolve, reject) => {
      const attrs = [
        new CognitoUserAttribute({ Name: 'email',            Value: email }),
        new CognitoUserAttribute({ Name: 'custom:role',       Value: role }),
        new CognitoUserAttribute({ Name: 'custom:first_name', Value: firstName }),
        new CognitoUserAttribute({ Name: 'custom:last_name',  Value: lastName }),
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

  // ── Login ─────────────────────────────────────────────────────────────────
  async function login({ email, password }) {
    return new Promise((resolve, reject) => {
      const cognitoUser = new CognitoUser({
        Username: email,
        Pool:     userPool,
        Storage:  AsyncStorage,
      });
      const authDetails = new AuthenticationDetails({ Username: email, Password: password });

      cognitoUser.authenticateUser(authDetails, {
        onSuccess(session) {
          cognitoUser.getUserAttributes((err, attrs) => {
            if (!err) _applyAttributes(cognitoUser, attrs);
            resolve(session);
          });
        },
        onFailure: reject,
      });
    });
  }

  // ── Logout ────────────────────────────────────────────────────────────────
  function logout() {
    userPool.getCurrentUser()?.signOut();
    setUser(null);
    setProfile(null);
  }

  // ── Get current JWT (for API calls) ──────────────────────────────────────
  async function getToken() {
    return new Promise((resolve, reject) => {
      const cognitoUser = userPool.getCurrentUser();
      if (!cognitoUser) return reject(new Error('Not logged in'));
      cognitoUser.getSession((err, session) => {
        if (err) return reject(err);
        resolve(session.getIdToken().getJwtToken());
      });
    });
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, register, confirmEmail, login, logout, getToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
