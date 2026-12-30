'use strict';
// Default browser/PC and Android host. Platform builds may replace this adapter.
const GamePlatform={
 name:window.FashionAndroid?'android':'web',
 confirm(message,done){done(window.confirm(message));},
 failure(message){window.alert(message);},
 attach(){},
 storage(){return window.localStorage;}
};
