<template>
    <!-- Side info -->
    <div class="ex-info">
        <h3 v-if="hasPhone">Text your <br/>vote to <br/><strong>{{phone}}</strong></h3>
        <div class="ex-code">
            <img src="@/assets/img/qr.jpg" alt="QR">
        </div>
        <h3 v-if="hasWeb">or join at<br/><strong>swiftpolling.com</strong><span class="badge">#{{webCode}}</span></h3>
    </div>
</template>

<script>

export default {
  name: 'control',
  props: {
        hasPhone: {
            type: Boolean,
            default: true
        },
        phone: {
            type: String,
            default: '(702)930-890'
        },
        hasWeb: {
            type: Boolean,
            default: true
        },
        webCode: {
            type: String,
            default: '00000'
        },
        qrCode: {
            type: String,
            default: 'qr.jpg'
        }
  }
}
</script>

<style scoped lang="scss">
.ex-info {
  text-align: center;
  strong {
    font-weight: 600;
  }
  h3 {
    font-size: 1.7rem;
    line-height: 1.3em;
  }
  .badge {
    background-color: $main;
    color: #fff;
    font-size: 1.4rem;
    position: relative;
    top: 4px;
    display: inline-table;
    padding: 8px 12px;
    border-radius: 4px;
    line-height: 1em;
  }
}
.ex-code {
  margin: 40px auto;
  img {
    width: 100%;
    max-width: 150px;
    height: auto;
  }
}
</style>
