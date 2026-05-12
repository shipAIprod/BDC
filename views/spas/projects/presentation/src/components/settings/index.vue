<template>
  <div class="ex-settings" :class="{ show: showSettings }">
    <div class="ex-settings-head">
      <div class="ex-settings-headcnt">
        <!-- Tabs ctrl -->
        <ul class="nav nav-tabs" id="myTab" role="tablist">
          <li class="nav-item" role="presentation">
            <a
              class="nav-link active"
              id="home-tab"
              data-toggle="tab"
              href="#home"
              role="tab"
              aria-controls="home"
              aria-selected="true"
              >Settings</a>
          </li>
          <li v-if="false" class="nav-item" role="presentation">
            <a
              class="nav-link"
              id="profile-tab"
              data-toggle="tab"
              href="#profile"
              role="tab"
              aria-controls="profile"
              aria-selected="false"
              >Remote Control</a>
          </li>
        </ul>
      </div>
      <div class="ex-settings-close">
        <a href="#" class="btn-close" @click="togglePageSetting('showSettings');">
          <svg-icon :icon="darkMode ? 'close-white' : 'close'"></svg-icon>
        </a>
      </div>
    </div>
    <div class="ex-settings-body">
      <div class="tab-content" id="myTabContent">
        <!-- Tab: Settings -->
        <div
          class="tab-pane fade show active"
          id="home"
          role="tabpanel"
          aria-labelledby="home-tab">
          <div v-if="pollType === 'poll'">
            <h5>Visualization type</h5>

            <vizualization-type-buttons
              :buttonsData="buttonsData"
              class="mb-3"
            ></vizualization-type-buttons>
          </div>

          <!-- <ex-checkbox :id="'check-sort-votes'" :isChecked="true"></ex-checkbox>-->

          <p v-if="pollType === 'poll' && vizualizationType === 'bar'" class="form-label color-box-label">Bar color</p>
          <color-picker
            v-if="pollType === 'poll' && vizualizationType === 'bar'"
            :colorsData="colorsData"
            :colorId="'barColor'"
            :position="'bottom'"
          ></color-picker>

          <div v-if="!isEmbedded">
            <p class="form-label color-box-label">Background Color</p>
            <color-picker :colorsData="colorsData" :colorId="'backgroundColor'" :position="'bottom'"></color-picker>

            <p class="form-label">Background Image</p>
            <file-upload :type="'presentationBackground'" :imgSize="'1280x720px JPG or PNG'"></file-upload>

            <p class="form-label">Logo Image</p>
            <file-upload :type="'logo'" :imgSize="'300x140px JPG or PNG'"></file-upload>
          </div>

          <p class="form-label">Font Family</p>
          <select class="form-control" v-model="fontFamilySelection">
            <option v-for="font in fontOptions" :key="font.id" :value="font.id">
              {{ font.id }}
            </option>
          </select>

          <p class="form-label color-box-label">Text Color</p>
          <color-picker :colorsData="colorsData" :colorId="'fontColor'" :position="isEmbedded ? 'bottom' : 'top'" :multiColor="pollType === 'wordCloud'"></color-picker>

          <div class="form-group-form switch-block">
            <div class="form-group-label">
              <p>Dark Mode</p>
            </div>
            <div @click="togglePageSetting('darkMode')" :class="[{'fs-checkbox-checked': darkMode}, 'fs-checkbox fs-checkbox-toggle']">
              <div class="fs-checkbox-marker">
                <div class="fs-checkbox-flag"></div>
                <span class="fs-checkbox-state fs-checkbox-state_on">ON</span>
                <span class="fs-checkbox-state fs-checkbox-state_off">OFF</span>
              </div>
            </div>
            <div class="fs-checkbox-element_wrapper">
              <input type="checkbox" class="switch fs-checkbox-element" aria-label="ON/OFF">
            </div>
          </div>
          <div class="form-group-form switch-block" v-if="pollType === 'poll' && (permissions || {}).canStartStopPolls">
            <div class="form-group-label">
              <p> Show Total Votes</p>
            </div>
            <div @click="togglePageSetting('showAudience')" :class="[{'fs-checkbox-checked': showAudience}, 'fs-checkbox fs-checkbox-toggle']">
              <div class="fs-checkbox-marker">
                <div class="fs-checkbox-flag"></div>
                <span class="fs-checkbox-state fs-checkbox-state_on">ON</span>
                <span class="fs-checkbox-state fs-checkbox-state_off">OFF</span>
              </div>
            </div>
            <div class="fs-checkbox-element_wrapper">
              <input type="checkbox" class="switch fs-checkbox-element" aria-label="ON/OFF">
            </div>
          </div>
        </div>
        <!-- Tab: Remote Control -->
        <div v-if="false"
          class="tab-pane fade"
          id="profile"
          role="tabpanel"
          aria-labelledby="profile-tab">
          Tab 2 content
        </div>
      </div>
    </div>
    <div class="ex-settings-foot">
      <button class="btn btn-primary" type="button" :disabled="isSavingBranding" @click="savePresentationBrandingTemplate">
        {{ isSavingBranding ? 'Saving...' : 'Save Presentation Template' }}
      </button>
    </div>
  </div>
</template>

<script>
import {
  mapActions,
  mapGetters,
  mapState
} from 'vuex';
import axios from 'axios';
import WebFont from 'webfontloader';
import utils from '../../../../common/utils';

import ColorPicker from '../color-picker';
import FileUpload from '../file-upload';
import SvgIcon from '../svg-icon';
import VizualizationTypeButtons from '../vizualization-type-buttons/';

export default {
  name: 'settings',
  components: {
    SvgIcon,
    FileUpload,
    ColorPicker,
    VizualizationTypeButtons
  },
  computed: {
    ...mapGetters([
      'showSettings',
      'fontFamily',
      'fontColor',
      'barColor',
      'backgroundColor',
      'darkMode',
      'showAudience',
      'isEmbedded',
      'vizualizationType'
    ]),
    ...mapState('poll', [
      'pollId',
      'pollType',
      'permissions',
      'presentationBackground'
    ]),
    fontFamilySelection: {
      get() {
        return this.fontFamily || 'Open Sans';
      },
      set(newValue) {
        this.setPageSetting({
          key: 'fontFamily',
          value: newValue
        });
        WebFont.load({
          google: {
            families: [newValue]
          }
        });
      }
    },
  },
  methods: {
    ...mapActions([
      'togglePageSetting',
      'setPageSetting'
    ]),
    getBrandingSaveUrl() {
      const baseUrl = process.env.VUE_APP_API_URL || '';
      const suffix = process.env.VUE_APP_ENVIRONMENT !== 'local' ? '/s' : '';
      return `${baseUrl}${suffix}/api/v1/brandingTemplate/user/presentation`;
    },
    async savePresentationBrandingTemplate() {
      this.isSavingBranding = true;
      try {
        const payload = {
          fontColor: this.fontColor || '#FFFFFF',
          barColor: this.barColor || '#FFFFFF00',
          chartType: this.vizualizationType || 'bar',
          darkMode: !!this.darkMode,
          showAudience: !!this.showAudience,
          fontFamily: this.fontFamilySelection || 'Open Sans',
          fontProvider: 'google',
          backgroundColor: this.presentationBackground ? null : (this.backgroundColor || null),
          backgroundImage: this.presentationBackground || null
        };

        if (utils.embedCode()) {
          await axios.put(`${this.getBrandingSaveUrl()}?eId=${utils.embedCode()}&id=${this.pollId}`, payload);
        } else {
          await axios.put(this.getBrandingSaveUrl(), payload, {
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          });
        }

        this.$notify({
          group: 'general',
          title: 'Saved',
          text: 'Presentation branding template updated successfully',
          type: 'success',
          duration: 3000
        });
      } catch (e) {
        this.$notify({
          group: 'general',
          title: 'Failed to save',
          text: 'Could not update presentation branding template',
          type: 'warning',
          duration: 5000
        });
      } finally {
        this.isSavingBranding = false;
      }
    },
    closeSettings() {
      this.isVisible = false;
    }
  },
  data() {
    return {
      isSavingBranding: false,
      fontOptions: [
        { provider: 'google', id: 'Roboto' },
        { provider: 'google', id: 'Lexend Peta' },
        { provider: 'google', id: 'Open Sans' },
        { provider: 'google', id: 'Alata' },
        { provider: 'google', id: 'Noto Sans JP' },
        { provider: 'google', id: 'Montserrat' },
        { provider: 'google', id: 'Gayathri' },
        { provider: 'google', id: 'Roboto Condensed' },
        { provider: 'google', id: 'Lato' },
        { provider: 'google', id: 'Oswald' },
        { provider: 'google', id: 'Krona One' }
      ],
      buttonsData: [
        {
          label: 'Bar',
          icon: 'chart-bar',
          type: 'bar'
        },
        {
          label: 'Donut',
          icon: 'chart-donut',
          type: 'donut'
        }
      ],
      colorsData: [
        {
          color: "#FDC734"
        },
        {
          color: "#F6BBD4"
        },
        {
          color: "#F28C93"
        },
        {
          color: "#50C895"
        },
        {
          color: "#9B5AE5"
        },
        {
          color: "#9F9F9F"
        }
      ]
    };
  }
};
</script>

<style scoped lang="scss">
@import "../../../../../../../public/css/checkbox.css";
@import "../../assets/scss/variables";
@import "../../assets/scss/mixins";

.ex-settings {
  position: fixed;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 10;
  width: $settings-width;
  background-color: $color-white;
  display: flex;
  flex-direction: column;
  border-top-left-radius: $element-roundness;
  border-bottom-left-radius: $element-roundness;
  transition: transform cubic-bezier(0.23, 1, 0.32, 1) 0.5s,
    box-shadow 0.35s ease-out;
  transform: translateX(100%);
  &.show {
    transform: translateX(0);
    box-shadow: -5px 0 30px 0 rgba(71, 71, 71, 0.25);
  }
}
.color-box-label {
  margin-bottom: 3px;
}
.ex-settings-head {
  display: flex;
  align-items: center;
}
.ex-settings-headcnt {
  flex: 1 1 auto;
  padding-right: 15px;
}
.ex-settings-head,
.ex-settings-foot {
  flex: 0 0 auto;
  padding: 20px 40px;
}
.ex-settings-body {
  flex: 1 1 auto;
  overflow-y: auto;
  @include scrollers();
  padding: 0 40px;
}
.ex-settings-foot {
  display: flex;
  justify-content: flex-end;
  .btn {
    margin-left: 10px;
  }
}

h5 {
  font-size: 1rem;
  margin-top: 38px;
  margin-bottom: 12px;
  color: $color-g6;
  &:first-of-type {
    margin-top: 0;
  }
}

.btn-close {
  transition: .25s transform ease-out;
  display: inline-block;
  padding: 8px 10px;
  line-height: 1em;
  margin-top: 3px;
  margin-right: -10px;
  &:hover {
    transform: scale(1.2);
  }
}

.fs-checkbox-toggle {
  display: inline-block;
}

.fs-checkbox-toggle .fs-checkbox-marker {
  width: 60px;
  height: 30px;
  border-radius: 30px;
  border: none;
  background-color: rgba(45, 54, 68, 0.25);
  margin-right: 0;
}

.fs-checkbox-toggle .fs-checkbox-flag {
  background: $color-white;
  border: 3px solid rgba(45, 54, 68, 0.25);
  border-radius: 100%;
}

.fs-checkbox-toggle .fs-checkbox-flag:after {
  display: none;
}

.fs-checkbox-toggle.fs-checkbox-checked .fs-checkbox-marker {
  background-color: #f7af3e;
}

.fs-checkbox-toggle.fs-checkbox-checked .fs-checkbox-flag {
  border-color: #f7af3e;
  background: #fff;
}

.fs-checkbox-toggle .fs-checkbox-state {
  color: #fff;
  font-weight: 700;
  line-height: 32px;
  font-size: 10px;
}

.fs-checkbox-toggle .fs-checkbox-state_on {
  color: #222;
}

.fs-checkbox-toggle .fs-checkbox-state_off {
  color: $color-white;
}

.switch-block {
  display: flex;
  margin-top: 25px;
  .form-group-label {
    float: left;
    color: $color-g5;
    flex: auto;
  }
  .fs-checkbox {
    float: right;
  }
}

.darktheme .ex-settings {
  background-color: #2d303b;
  color: $color-white;
  .nav-link.active {
    color: $color-white;
    border-bottom-color: white;
  }
  h5, .form-label, .form-group-label {
    color: $color-g4;
  }
  .file-upload {
    background-color: #2F323B;
    ::v-deep {
      .file-upload-picto {
        background-color: #2F323B;
      }
      .remove-image {
        color: $color-white;
      }
    }
  }
  .form-control {
    background-color: #2F323B;
    color: white;
  }
  ::v-deep .colors-btn-custom {
    background-color: #2F323B;
  }
}
.file-upload {
  ::v-deep {
    .file-upload-content.has-image .file-upload-picto {
      justify-content: normal;
      .svg-container {
        display: none;
      }
    }
  }
}
.colors {
  ::v-deep .svg-container {
    display: inline-grid;
  }
}

@media only screen and (max-width: 1000px) {
  .ex-settings-body {
    padding: 0 20px;
  }
  .ex-settings-head,
  .ex-settings-foot {
    padding: 20px;
  }
  .ex-settings {
    width: 330px;
  }
}
</style>
