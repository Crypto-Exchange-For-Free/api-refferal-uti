export interface UserSession {
  iat: number;
  exp: number;
  sub: string;
  iss: string;
  aud: string[];
  jti: string;
  uid: string;
  username: any;
  email: string;
  role: string;
  level: number;
  state: string;
  referral_id: any;
}
