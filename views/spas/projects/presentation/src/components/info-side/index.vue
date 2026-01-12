<template>
  <!-- Side info -->
  <div class="ex-info">
    <h3 v-if="smsEnabled">Text your <br/>vote to <br/><strong>{{formattedPhoneNumber}}</strong></h3>
    <h5 v-if="smsEnabled">Participating in our SMS voting opts you into receiving SMS messages, allowing us to communicate via texts.</h5>
    <div class="ex-code" v-if="WEBVotingEnabled">
      <img v-if="qrCode" :src="qrCode" alt="QR">
    </div>
    
   <div v-if="WEBVotingEnabled" class="join-at-container">
     <div class="join-at-text">{{joinAt}}</div>
     <div><strong>enterengage.digitaljoy.media</strong></div>
     <div><span class="badge">#{{eventCode}}</span></div>
   </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';

export default {
  name: 'info-slide',
  computed: {
    ...mapState({
      formattedPhoneNumber: (state) => state.user.formattedPhoneNumber,
      eventCode: (state) => state.user.eventCode,
      smsEnabled: (state) => state.poll.smsEnabled,
      WEBVotingEnabled: (state) => state.poll.WEBVotingEnabled,
      qrCode: (state) => state.user.qrCode
    }),
    joinAt() {
      return this.smsEnabled ? 'or join at' : 'Join at';
    }
  },
  watch: {
    eventCode(value) {
      value && this.getQRCode();
    }
  },
  methods: {
    ...mapActions([
      'getQRCode'
    ])
  },
  mounted() {
    this.eventCode && this.getQRCode();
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
    font-size: 1.5rem;
    line-height: 1.3em;
  }
  h5 {
    font-size: 0.7rem;
    font-style: italic;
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
.join-at-container {
  font-size: 19px !important;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  .join-at-text {
    font-size: 1.5rem;
  }
}
@media only screen and (max-width: 1200px) {
  .ex-info {
    h3 {
      font-size: 1.4vw;
    }
    .badge {
      font-size: 2.2vw;
    }
  }

}
</style>
