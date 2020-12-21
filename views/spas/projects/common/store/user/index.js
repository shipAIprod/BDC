/* eslint-disable */
import axios from 'axios';
import BallotError from '../../classes/BallotError';
import utils from '../../utils';

export default {
  state: {
    userId: null,
    isAuthenticated: false,
    phoneNumber: null,
    formattedPhoneNumber: null,
    accountName: '',
    eventCode: '',
    logo: '',
    uploadInProgress: false,
    urls: JSON.parse(window.urls),
    assetsBase: window.assetsLink
  },
  getters: {
    accountNameWebsocketRequests(state) {
      return [{
        action: 'join',
        groupName: `/poll:${state.accountName}`
      }];
    }
  },
  mutations: {
    setPhoneNumber(state, { phoneNumber, formattedPhoneNumber }) {
      state.phoneNumber = phoneNumber;
      state.formattedPhoneNumber = formattedPhoneNumber;
    },
    setLogo(state, logo) {
      state.logo = logo;
    },
    setEventCode(state, eventCode) {
      state.eventCode = eventCode;
    },
    setAccountName(state, accountName) {
      state.accountName = accountName;
    }
  },
  actions: {
    async getUserInfo({ state, commit }) {
      try {
        const {
          data: {
            phoneNumber,
            formattedPhoneNumber,
            accountName,
            eventCode,
            logo
          }
        } = await axios.get(
          `${state.urls.userData}`,
          {
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          }
        );
        commit('setPhoneNumber', {
          phoneNumber,
          formattedPhoneNumber
        });
        commit('setLogo', logo);
        commit('setAccountName', accountName);
        commit('setEventCode', eventCode);
      } catch (e) {
        throw new BallotError({
          message: e,
          id: 'GET_USER_INFO',
          statusCode: 401
        });
      }
    },
    async uploadLogo({ state, commit, dispatch }, { file, onUploadProgress }) {
      try {
        if (this.uploadInProgress) return;
        const formData = new FormData();
        if (file.size / Math.pow(1024, 2) >= sizeLimit) {
          throw new Error('SIZE_LIMIT');
        }
        formData.append('filename', file);
        this.uploadInProgress = true;

        const {
          data: {
            uploadedFile
          }
        } = await axios.post(
          state.urls.uploadImageLink + 'logo', // presentationBackground // @todo: more to the page settings store, or maybe generalize the upload method to utils first, and then both stores can use it
          formData,
          {
            onUploadProgress,
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          }
        );
        commit('setLogo', `${this.assetsBase}${uploadedFile}`);
        await utils.wait();
        await dispatch('assignUserLogo');
        this.uploadInProgress = false;
      } catch (e) {
        throw new BallotError({
          message: e,
          id: 'UPLOAD_LOGO',
          statusCode: 400
        });
      }
    },
    async assignUserLogo({ state }) {
      try {
        await axios.put(
          state.urls.userLogo,
          {
            logo: state.logo
          },
          {
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          }
        );
      } catch (e) {
        throw new BallotError({
          message: e,
          id: 'ASSIGN_USER_LOGO',
          statusCode: 500
        });
      }
    }
  },
  modules: {
  }
};