/* eslint-disable */
import axios from 'axios';
import UserToken from '../../classes/UserToken';
import * as Sentry from '@sentry/vue';

export default {
  namespaced: true,
  state: {
    email: '',
    name: '',
    password: '',
    birthday: '',
    avatar: '',
    authType: 'email',
    points: 0,
    rank: '',
    voterId: null,
    externalToken: null,
    authorizationToken: null,
    isAuthenticated: false,
    showAuthHeader: false, // @todo make this configurable - will be false for BBL
    view: 'poll',
    formFields: [],
    skipAuthentication: false,
    errorMessage: '',
    showTimer: false,
    timerLimit: 30,
    period: 30,
    pageLoadTime: 0,

    gamify: window.gamify,
    gamificationLinks: window.gamificationLinks,
    hashSettings: {},
    startTime: null,
    accountName: window.accountName
  },
  getters: {
    getToken: () => {
      return (localStorage || {}).authorization_token;
    },
    userId: () => {
      return (localStorage || {}).userId;
    },
    authType: () => {
      return (localStorage || {}).authType;
    },
    isGamificationEnabled: (state) => {
      return (state.gamify || {}).enabled;
    },
    checkAuthentication: (state) => {
      return !((state.gamify || {}).enabled && !state.skipAuthentication && !state.isAuthenticated);
    }
  },
  mutations: {
    setView(state, name) {
      const POSSIBLE_VIEWS = ['poll', 'leaderboard', 'login', 'signup', 'correctAnswer', 'winner'];
      state.view = POSSIBLE_VIEWS.includes(name) ? name : 'poll';
    },
    setAuthorizationToken(state, token) {
      state.authorizationToken = token;
      localStorage.authorization_token = token;
    },
    setVoterId(state, voterId) {
      state.voterId = voterId;
      localStorage.userId = voterId;
    },
    setName(state, name) {
      state.name = name;
      localStorage.voterName = name;
    },
    setEmail(state, email) {
      state.email = email;
    },
    setPassword(state, password) {
      state.password = password;
    },
    setBirthday(state, date) {
      state.birthday = date;
    },
    setAuthType(state, authType) {
      state.authType = authType;
      localStorage.authType = authType;
    },
    setRank(state, rank) {
      state.rank = rank;
    },
    setPoints(state, points) {
      state.points = points;
    },
    setAuthState(state, isAuthenticated) {
      state.isAuthenticated = isAuthenticated;
    },
    setRegistrationType(state, type) {
      switch(type) {
        case 'minimal':
          state.formFields = ['name', 'email', 'birthday', 'password'];
          break;
        case 'nameOnly': {
          state.formFields = ['name'];
          const uuId = new UserToken().uuidv4();
          state.email = `${uuId}@excitem.tv`;
          state.password = `pass-${uuId}`;
          state.birthday = '1970-01-01';
          break;
        }
        // @todo add more options
      }
    },
    setError(state, message) {
      state.errorMessage = message;
    },
    setHashSettings(state) {
      try {
        state.hashSettings = JSON.parse(decodeURIComponent(window.location.hash.substring(1)));
      } catch(e) {
        state.hashSettings = {};
      }
    },
    setTimer(state, timerLimit) {
      state.showTimer = true;
      state.timerLimit = timerLimit || 30;
    },
    setStartTime(state, date) {
      state.startTime = date;
    },
    setPeriod(state, period) {
      state.period = period || 30;
    },
    setExternalToken(state, token) {
      console.log('token', token);
      state.externalToken = token;
    }
  },
  actions: {
    switchView({ commit }, viewName) {
      commit('setView', viewName);
    },
    initAuthorizedState({state, commit}, {
      authorizationToken,
      voterId,
      name
    }) {
      commit('setView', state.hashSettings.view || 'poll');
      commit('setAuthorizationToken', authorizationToken);
      commit('setVoterId', voterId);
      commit('setAuthState', true);
      commit('setAuthType', 'email'); //@todo add support for social networks
      commit('setName', name);
      commit('setAuthState', !!voterId);
    },
    async loginByEmailPassword({ state, commit, dispatch }, group) {
      try {
        const { data } = await axios.post(`${state.gamificationLinks.voterSignIn}`, {
          email: state.email,
          password: group === 'veev' ? `${group}${state.email}${state.name}` : state.password
        });
        const {
          authorization_token: authorizationToken,
          id: voterId,
          errorMessage
        } = data;
        if (errorMessage) {
          commit('setError', errorMessage);
          throw new Error(state.errorMessage);
        }
        if (!authorizationToken) {
          return commit('setView', 'signup');
        }
        dispatch('initAuthorizedState', {
          authorizationToken,
          voterId,
          name: state.name
        });
      } catch (e) {
        throw new Error(e);
      }
    },
    async signUpByEmailPassword({ state, commit, dispatch }, group) {
      dispatch('signup', {
        email: state.email,
        password: group === 'veev' ? `${group}${state.email}${state.name}` : state.password,
        name: state.name,
        birthday: '1970-01-01',
        accountName
      });
    },
    async loginByToken({ state, commit, dispatch, rootState }) {
      try {
        if (!state.externalToken) {
          return commit('setView', 'signup');
        }
        const {
          data: {
            body
          }
        } = await axios.post(`${state.gamificationLinks.voterSignIn}/token`, {}, {
          headers: {
            Authorization: `Bearer ${state.externalToken}`
          }
        });

        const {
          authorization_token: authorizationToken,
          id: voterId,
          errorMessage
        } = JSON.parse(body);
        if (errorMessage) {
          commit('setError', errorMessage);
          throw new Error(state.errorMessage);
        }
        if (!authorizationToken) {
          return commit('setView', 'signup');
        }

        dispatch('initAuthorizedState', {
          authorizationToken,
          voterId,
          name
        });
      } catch (e) {
        throw new Error(e);
      }
    },
    async signup({ state, commit, rootState, dispatch }, {
      email,
      name,
      password,
      birthday,
      acceptTerms,
      zipCode,
      phoneNumber,
      optIns,
      accountName
    }) {
      try {
        const {
          data: {
            authorization_token: authorizationToken,
            id: voterId,
            errorMessage
          }
        } = await axios.post(state.gamificationLinks.voterSignUp, {
          email,
          name,
          password,
          birthday,
          acceptTerms,
          zipCode,
          phoneNumber,
          optIns,
          accountName
        });
        if (errorMessage) {
          commit('setError', errorMessage);
          throw new Error(state.errorMessage);
        }
        dispatch('initAuthorizedState', {
          authorizationToken,
          voterId,
          name
        });
      } catch (e) {
        Sentry.captureException(e);
        throw new Error(e);
      }
    },
    logout({ commit }) {
      commit('setAuthorizationToken', null);
      commit('setAuthType', 'email');
      commit('setVoterId', null);
      commit('setName', '');
      commit('setView', 'signup');
    },
    async getVoterData({ commit, getters, state, dispatch }, accountName) {
      try {
        const path = getters.authType === 'email' ? 'e/' : 's/';
        const { data: {
         points,
         rank,
         name,
         voterId
        }} = await axios.get(`${state.gamificationLinks.voterInfo}${path}${localStorage.userId}`,
          {
            params: {
              accountName: accountName
            },
            headers: {
              Authorization: getters.getToken
            }
          });
        commit('setPoints', points);
        commit('setRank', rank);
        commit('setName', name);
        commit('setVoterId', voterId);
        commit('setAuthState', !!voterId);
      } catch (e) {
        if ((e.response || {}).status === 401) {
          return dispatch('logout');
        }
        throw new Error(e);
      }
    },
    async checkForValidSession({ state, getters, dispatch }, accountName) {
      try {
        if (!getters.userId ||
          !getters.authType ||
          ['email', 'facebook'].indexOf(getters.authType) === -1 ||
          !getters.getToken ||
          !state.gamificationLinks.voterInfo ||
          !accountName) return false;
        await dispatch('getVoterData', accountName);
        return state.isAuthenticated;
      } catch (e) {
        throw new Error(e);
      }
    },
    async getLeaderboard({ state }, group) {
      const { data } = await axios.get(state.gamificationLinks.rankings, {
        params: {
          limit: group === 'bbl' ? 6 : 5
        }
      });
      return data;
    },
    async registerVote({ state, getters }, data) {
      if (!getters.isGamificationEnabled) return;
      const {
        data: {
          userVoteLink
        }
      } = await axios.get(`${state.gamificationLinks.userVoteLinkGenerator}${state.authType}`);
      await axios.post(userVoteLink, {...data, ...{
        startTime: state.startTime,
        endTime: Date.now(),
        period: state.showTimer ? state.period : undefined
      }}, {
        headers: {
          Authorization: getters.getToken
        }
      });
    },
    loadHashSettingsView({ commit, state}) {
      commit('setHashSettings');
      const {
        view
      } = state.hashSettings;
      commit('setView', view);
    },
    loadHashSettings({ commit, state}) {
      commit('setHashSettings');
      const {
        view,
        timer,
        period,
        startTime
      } = state.hashSettings;
      view !== state.view && commit('setView', view);
      timer && commit('setTimer', period);
      timer && commit('setPeriod', period);
      startTime && commit('setStartTime', startTime);
    },
    getExternalToken: ({ commit }) => {
      const params = new URLSearchParams(window.location.search);
      const externalToken = params.get('extToken') || '';
      commit('setExternalToken', externalToken);
    },
    getCredentials({ commit }) {
      const params = new URLSearchParams(window.location.search);
      const email = params.get('email') || '';
      const firstName = params.get('firstName') || '';
      const lastName = params.get('lastName') || '';
      const name = params.get('name') ? params.get('name') : `${firstName} ${lastName}`;
      commit('setEmail', email);
      commit('setName', name);
    },
  }
};
