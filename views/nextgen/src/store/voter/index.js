/* eslint-disable */
import axios from 'axios';
import Vue from 'vue';
import UserToken from '../../classes/UserToken';

export default {
  namespaced: true,
  state: {
    email: '',
    name: '',
    password: '',
    birthday: '',
    avatar: '',
    authType: '',
    points: 0,
    rank: '',
    voterId: null,
    authorizationToken: null,
    isAuthenticated: true,
    view: 'poll',
    formFields: [],
    skipAuthentication: false
  },
  getters: {
    token: () => {
      return (localStorage || {}).authorization_token;
    },
    userId: () => {
      return (localStorage || {}).userId;
    },
    authType: () => {
      return (localStorage || {}).authType;
    }
  },
  mutations: {
    setView(state, name) {
      const POSSIBLE_VIEWS = ['poll', 'leaderboard', 'login', 'signup'];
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
          console.log('state.email', state.email);
          break;
        }
        // @todo add more options
      }
    }
  },
  actions: {
    switchView({ commit }, viewName) {
      commit('setView', viewName);
    },
    async signup({ state, commit, rootState }, {
      email,
      name,
      password,
      birthday,
      acceptTerms,
      zipCode,
      phoneNumber,
      optIns
    }) {
      try {
        const {
          data: {
            authorization_token: authorizationToken,
            id: voterId,
            errorMessage
          }
        } = await axios.post(rootState.gamificationLinks.voterSignUp, {
          email,
          name,
          password,
          birthday,
          acceptTerms,
          zipCode,
          phoneNumber,
          optIns
        });
        if (errorMessage) {
          Vue.notify({
            group: 'general',
            title: 'Signup failed',
            type: 'error',
            text: errorMessage,
            duration: -1
          });
          return;
        }
        console.log('authorizationToken', authorizationToken, voterId);
        commit('setView', 'poll');
        commit('setAuthorizationToken', authorizationToken);
        commit('setVoterId', voterId);
        commit('setAuthType', 'email'); //@todo add support for social networks
        commit('setName', name);
      } catch (e) {
        console.log('e', e);
        // @todo set error message
      }
    },
    checkGamification({ commit, rootGetters }) {
      return rootGetters.isGamificationEnabled;
    },
    async getVoterData({ commit, getters, rootState }) {
      try {
        const path = getters.authType === 'email' ? 'e/' : 's/';
        const { data: {
         points,
         rank,
         name,
         voterId
        }} = await axios.get(`${rootState.gamificationLinks.voterInfo}${path}${getters.userId}`,
          {
            params: {
              accountName: rootState.accountName
            },
            headers: {
              Authorization: getters.token
            }
          });
        commit('setPoints', points);
        commit('setRank', rank);
        commit('setName', name);
        commit('setVoterId', voterId);
        commit('setAuthState', !!voterId);
      } catch (e) {
        console.log('e', e); // @todo
      }
    },
    async checkForValidSession({ state, dispatch, getters, rootState }) {
      try {
        if (!getters.userId ||
          !getters.authType ||
          ['email', 'facebook'].indexOf(getters.authType) === -1 ||
          !getters.token ||
          !rootState.gamificationLinks.voterInfo ||
          !rootState.accountName) return false;
        await dispatch('getVoterData');
        return state.isAuthenticated;
      } catch (e) {
        console.log('e', e); // @todo
      }
    }
  }
};
