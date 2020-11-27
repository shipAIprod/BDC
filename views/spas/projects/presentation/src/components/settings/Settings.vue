<template>
    <div 
        class="ex-settings"
        :class="{'show' : this.isVisible}">
        <div class="ex-settings-head">
            <div class="ex-settings-headcnt">

                <!-- Tabs ctrl -->
                <ul class="nav nav-tabs" id="myTab" role="tablist">
                    <li class="nav-item" role="presentation">
                        <a class="nav-link active" id="home-tab" data-toggle="tab" href="#home" role="tab" aria-controls="home" aria-selected="true">Settings</a>
                    </li>
                    <li class="nav-item" role="presentation">
                        <a class="nav-link" id="profile-tab" data-toggle="tab" href="#profile" role="tab" aria-controls="profile" aria-selected="false">Remote Control</a>
                    </li>
                </ul>

            </div>
            <div class="ex-settings-close">
                <a href="#" class="btn-close" @click="closeSettings">
                    <svg-icon icon="close"></svg-icon>
                </a>
            </div>
        </div>
        <div class="ex-settings-body">
            <div class="tab-content" id="myTabContent">

                <!-- Tab: Settings -->
                <div class="tab-pane fade show active" id="home" role="tabpanel" aria-labelledby="home-tab">
                    <h5>Visualization type</h5>

                    <select-buttons :buttonsData="buttonsData" class="mb-3"></select-buttons>

                    <ex-checkbox :id="'check-sort-votes'" :isChecked="true"></ex-checkbox>

                    <h5>Bar color</h5>

                    <color-picker :colorsData="colorsData"></color-picker>

                    <h5>Background</h5>

                    <p class="form-label">Color:</p>
                    <color-picker :colorsData="colorsData"></color-picker>

                    <p class="form-label">Image</p>
                    <file-upload :imgSize="'300x140px JPG or PNG'"></file-upload>


                    <h5>Text</h5>

                    <p class="form-label">Font Family</p>
                    <select class="form-control">
                        <option>Poppins</option>
                        <option>Open Sans</option>
                        <option>Helvetica</option>
                        <option>Muli</option>
                    </select>

                    <p class="form-label">Color</p>
                    <color-picker :colorsData="colorsData"></color-picker>

                    
                </div>

                <!-- Tab: Remote Control -->
                <div class="tab-pane fade" id="profile" role="tabpanel" aria-labelledby="profile-tab">Tab 2 content</div>

            </div>
        </div>
        <div class="ex-settings-foot">
            <ex-button :btntype="'secondary'" @click="closeSettings">Cancel</ex-button>
            <ex-button :btntype="'primary'">Save settings</ex-button>
        </div>
    </div>
</template>

<script>

import ExButton from '../ex-button/Ex-button';
import ExCheckbox from '../ex-checkbox/Ex-checkbox';
import SelectButtons from '../select-buttons/Select-buttons';
import ColorPicker from '../color-picker/Color-picker';
import FileUpload from '../file-upload/File-upload';
import SvgIcon from '../svg-icon/Svg-icon';

export default {
  name: 'settings',
  components: {
      ExButton,
      SvgIcon,
      SelectButtons,
      ExCheckbox,
      FileUpload,
      ColorPicker,
  },
  props: {
    isVisible: {
        type: Boolean,
        default: false
    }
  },
  methods: {
      closeSettings() {
          this.isVisible = false;
      }
  },
  data() {
    return {
      buttonsData: [
        {
          label: 'Bar',
          icon: 'chart-bar',
          isActive: true,
        },
        {
          label: 'Pie chart',
          icon: 'chart-pie',
          isActive: false,
        },
      ],
      colorsData: [
          {
              color: '#FDC734',
              isActive: false
          },
          {
              color: '#F6BBD4',
              isActive: false
          },
          {
              color: '#F28C93',
              isActive: false
          },
          {
              color: '#50C895',
              isActive: true
          },
          {
              color: '#9B5AE5',
              isActive: false
          },
          {
              color: '#FFFFFF',
              isActive: false
          },
      ]
    }
  }
}
</script>

<style scoped lang="scss">
    @import '../../assets/scss/variables';
    @import '../../assets/scss/mixins';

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
        transition: transform cubic-bezier(0.230, 1.000, 0.320, 1.000) .5s, box-shadow .35s ease-out;
        transform: translateX(100%);
        &.show {
            transform: translateX(0);
            box-shadow: -5px 0 30px 0 rgba(71,71,71,0.25);
        }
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
        color: $color-g5;
        &:first-of-type {
            margin-top: 0;
        }
    }
    
</style>
