<template>
  <div :class="['file-upload', assetUploadStatus, { 'has-delete': hasImage, [`p${parseInt(assetUploadProgress / 10) * 10}`]: assetUploadProgress > 0 }]">
    <input
      type="file"
      ref="image"
      class="custom-file-input"
      id="customFile"
      @change="onFileChange"
      :title="hasImage ? 'Upload new image' : 'Upload image'"
    >
    <button v-if="hasImage" type="button" class="btn btn-outline remove-image" @click="resetImage">
      <fa-icon icon="trash" />
    </button>
    <div class="file-upload-content" :class="{'has-image': thumbnail}">
      <div class="file-upload-picto">
        <img v-if="thumbnail" :src="thumbnail" @error="imageLoadError">
        <svg-icon icon="image"></svg-icon>
      </div>
      <div class="file-upload-progress" v-if="assetUploadStatus === 'in-progress'">
        <h6>Uploading ...</h6>
        <p>{{assetUploadProgress}}%</p>
      </div>
      <div class="file-upload-copy">
        <h6>{{ this.label }}</h6>
        <p v-if="this.imgSize">{{ this.imgSize }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import { mapMutations, mapActions, mapState, mapGetters } from 'vuex';
import utils from '../../../../common/utils';

import SvgIcon from '../svg-icon/';

export default {
  name: 'file-upload',
  components: {
    SvgIcon
  },
  data() {
    return {
      assetUploadProgress: 0,
      assetUploadStatus: ''
    };
  },
  props: {
    type: {
      type: String
    },
    label: {
      type: String,
      default: 'Click to upload image'
    },
    imgSize: {
      type: String
    }
  },
  computed: {
    ...mapState({
      uploadInProgress: (state) => state.user.uploadInProgress,
      sizeLimit: (state) => state.user.sizeLimit,
      presentationBackground: (state) => state.poll.presentationBackground,
      logo: (state) => state.user.logo
    }),
    ...mapGetters('poll', [
      'pollId'
    ]),
    hasImage() {
      switch (this.type) {
        case 'logo':
          return !!this.logo;
        case 'presentationBackground':
          return !!this.presentationBackground
        default:
          return false;
      }
    },
    thumbnail() {
      return this[this.type] && `${this[this.type]}.thumbnail.png`;
    },
    originalImg() {
      return this[this.type] && `${this[this.type]}`;
    }
  },
  methods: {
    ...mapActions([
      'assignAsset',
      'uploadAsset',
      'setPageSetting'
    ]),
    ...mapMutations([
      'setLogo'
    ]),
    ...mapMutations('poll', [
      'setPresentationBackground'
    ]),
    async onFileChange() {
      if (!this.$refs.image.files.length) return;
      if (this.uploadInProgress) {
        this.$notify({
          group: 'general',
          title: 'Please wait',
          text: 'There is an upload in progress',
          type: 'warning',
          duration: 5000
        });
      }
      try {
        this.assetUploadStatus = 'in-progress';
        const assetPath = await this.uploadAsset({
          file: this.$refs.image.files[0],
          type: this.type,
          onUploadProgress: (progressEvent) => {
            this.assetUploadProgress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          }
        });
        this[this.type === 'logo' ? 'setLogo' : 'setPresentationBackground'](assetPath);
        await this.assignAsset({
          assetPath,
          type: this.type,
          pollId: this.pollId
        });
        await this.syncPageSettingsAsset(assetPath);
        this.assetUploadStatus = 'uploaded';
      } catch(e) {
        this.assetUploadStatus = 'failed';
        this.$notify({
          group: 'general',
          title: 'Failed to upload',
          text: ((e || {}).code || '') === 'SIZE_LIMIT' ? `Please ensure your image is under ${this.sizeLimit}MB` : 'Please check your image file type and try again',
          type: 'warning',
          duration: 5000
        });
      } finally {
        this.$refs.image.value = null;
        this.assetUploadProgress = 0;
      }
    },
    async resetImage() {
      if (!utils.embedCode()) {
        await this.assignAsset({
          assetPath: null,
          type: this.type,
          pollId: this.pollId
        });
      }
      this[this.type === 'logo' ? 'setLogo' : 'setPresentationBackground'](null);
      await this.syncPageSettingsAsset('');
    },
    async syncPageSettingsAsset(assetPath) {
      if (this.type === 'presentationBackground') {
        await this.setPageSetting({
          key: 'backgroundImage',
          value: assetPath || ''
        });
        return;
      }
      if (this.type === 'logo') {
        await this.setPageSetting({
          key: 'logo',
          value: assetPath || ''
        });
      }
    },
    imageLoadError(event) {
      event.target.src = this.originalImg;
    }
  }
};
</script>

<style scoped lang="scss">
.file-upload {
  position: relative;
  border: 1px dashed $color-g3;
  border-radius: 8px;
  transition: border .25s ease-out, box-shadow .25s ease-out;
  padding: 8px;
  background-color: $color-white;
  &:hover {
    border-color: $color-g5;
    box-shadow: 0 3px 9px rgba(54,54,54,.1);
  }
  input {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    z-index: 1;
    cursor: pointer;
  }
  &.has-delete {
    input {
      width: calc(100% - 44px);
    }
  }
  .remove-image {
    position: absolute;
    right: 5px;
    top: 0px;
    cursor: pointer;
    font-size: 18px;
    color: rgb(53 80 110 / 90%);
    z-index: 1;
    padding: 5px;
    border: none;
    background: transparent;
  }
}
.file-upload-content {
  display: flex;
  align-items: center;
}
.file-upload-copy {
  h6 {
    font-weight: 400;
    font-size: .95rem;
    margin: 0;
    color: $color-g4;
  }
  p {
    color: $color-g3;
    margin: 0;
    margin-top: 2px;
    font-size: .8rem;
  }
}
.file-upload-progress {
  h6 {
    font-weight: 400;
    font-size: .95rem;
    margin: 0;
    color: $color-g5;
  }
  p {
    color: $color-g5;
    margin: 0;
    margin-top: 2px;
    font-size: 0.9rem;
    font-weight: bold;
  }
}
.file-upload-picto {
  flex: 0 0 auto;
  background-color: $color-g2;
  border-radius: 4px;
  width: 50px;
  height: 50px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  img {
    width: 50px;
    height: 50px;
    object-fit: contain;
  }
}

.file-upload {
  &.in-progress {
    .file-upload-copy {
      display: none;
    }
    &.p0 {
      background: linear-gradient(to right, #fff 0%, #fff);
    }
    &.p10 {
      background: linear-gradient(to right, $progress-color 10%, #fff 10%, #fff);
    }
    &.p20 {
      background: linear-gradient(to right, $progress-color 20%, #fff 20%, #fff);
    }
    &.p30 {
      background: linear-gradient(to right, $progress-color 30%, #fff 30%, #fff);
    }
    &.p40 {
      background: linear-gradient(to right, $progress-color 40%, #fff 40%, #fff);
    }
    &.p50 {
      background: linear-gradient(to right, $progress-color 50%, #fff 50%, #fff);
    }
    &.p60 {
      background: linear-gradient(to right, $progress-color 60%, #fff 60%, #fff);
    }

    &.p70 {
      background: linear-gradient(to right, $progress-color 70%, #fff 70%, #fff);
    }

    &.p80 {
      background: linear-gradient(to right, $progress-color 80%, #fff 80%, #fff);
    }

    &.p90 {
      background: linear-gradient(to right, $progress-color 90%, #fff 90%, #fff);
    }

    &.p100 {
      background: linear-gradient(to right, $progress-color 100%, $progress-color);
    }
  }
}

</style>


