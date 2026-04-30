/* eslint-disable */
import axios from 'axios';
import BallotError from '../../classes/BallotError';
import utils from '../../utils';
import { getLocalStorage } from '../../utils/storage';

const localStorage = getLocalStorage();

export default {
  state: {
    userId: null,
    isAuthenticated: false,
    phoneNumber: null,
    formattedPhoneNumber: null,
    accountName: '',
    eventCode: '',
    logo: '',
    sizeLimit: 5,
    qrCode: null,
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
    },
    pptAddinMainPage(state) {
      return state.urls.PPTAddinMainPage;
    }
  },
  mutations: {
    setPhoneNumber(state, { phoneNumber, formattedPhoneNumber }) {
      state.phoneNumber = phoneNumber;
      state.formattedPhoneNumber = formattedPhoneNumber;
    },
    setLogo(state, logo) {
      state.logo = logo;
      localStorage && localStorage.setItem('logo', logo);
    },
    setEventCode(state, eventCode) {
      state.eventCode = eventCode;
    },
    setAccountName(state, accountName) {
      state.accountName = accountName;
    },
    setQRCode(state, code) {
      state.qrCode = code;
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
        } = utils.embedCode() ?
          await axios.get(`${state.urls.userData}?eId=${utils.embedCode()}`) :
          await axios.get(`${state.urls.userData}`, {
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          });
        commit('setPhoneNumber', {
          phoneNumber,
          formattedPhoneNumber
        });
        commit('setLogo', logo || '');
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
    async uploadAsset({ state }, { file, type, onUploadProgress }) {
      try {
        if (this.uploadInProgress) return;
        const formData = new FormData();
        if (file.size / Math.pow(1024, 2) >= this.sizeLimit) {
          throw new Error('SIZE_LIMIT');
        }
        formData.append('filename', file);
        this.uploadInProgress = true;

        const {
          data: {
            uploadedFile
          }
        } = await axios.post(
          `${state.urls.uploadImageLink}${type}`,
          formData,
          {
            onUploadProgress,
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          }
        );
        this.uploadInProgress = false;
        return `${state.assetsBase}${uploadedFile}`;
      } catch (e) {
        this.uploadInProgress = false;
        throw new BallotError({
          message: e,
          id: 'UPLOAD_ASSET',
          statusCode: 400
        });
      }
    },
    async assignAsset({ state }, { assetPath, type, pollId = 0 }) {
      try {
        if (utils.embedCode()) {
          await axios.put(
            `${state.urls.assignAsset}${type}?id=${pollId}&eId=${utils.embedCode()}`,
            {
              assetPath
            }
          );
          return;
        }

        await axios.put(
          `${state.urls.assignAsset}${type}?id=${pollId}`,
          {
            assetPath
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
    },
    async getQRCode({ state, commit, rootState }) {
      try {
        commit('setQRCode', null);
        const baseUrl = `${state.urls.QRCodePresentationLink}${state.eventCode}`;
        const params = new URLSearchParams();
        if (rootState.poll.pollGroupId) {
          params.set('pollGroupId', rootState.poll.pollGroupId);
          params.set('accountName', state.accountName);
        }
        if (utils.embedCode()) {
          params.set('eId', utils.embedCode());
        }
        const queryString = params.toString();
        const url = queryString ? `${baseUrl}?${queryString}` : baseUrl;
        const options = utils.embedCode() ? {} : {
          headers: { Authorization: `Bearer ${utils.token()}` }
        };
        const { data: { img } } = await axios.get(url, options);
        commit('setQRCode', img);
      } catch (e) {
        throw new BallotError({
          message: e,
          id: 'GET_QR_CODE',
          statusCode: 500
        });
      }
    }
  },
  modules: {
  }
};
