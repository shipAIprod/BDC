
<template>
  <div class="file-upload">
      <input type="file" class="custom-file-input" id="customFile">
      <div class="file-upload-content">
          <div class="file-upload-picto">
              <svg-icon icon="image"></svg-icon>
          </div>
          <div class="file-upload-copy">
              <h6>{{ this.label }}</h6>
              <p v-if="this.imgSize">{{ this.imgSize }}</p>
          </div>
      </div>
  </div>
</template>

<script>

import SvgIcon from '../svg-icon/Svg-icon';

export default {
  name: "file-upload",
  components: {
      SvgIcon
  },
  props: {
      label: {
          type: String,
          default: 'Click to upload image'
      },
      imgSize: {
          type: String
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
}
</style>


