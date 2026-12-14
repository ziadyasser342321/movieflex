const nodemailer=require('nodemailer');

const transporter=nodemailer.createTransport({
    host:process.env.EMAIL_HOST,
    port:Number(process.env.EMAIL_PORT),
    auth:{
        user:process.env.EMAIL_USER,
        pass:process.env.EMAIL_PASS
    }
});
const sendemail=async(option)=>{
  const emailoption={
    from:'netflix support<support@myproject.com>',
    to:option.email,
    subject:option.subject,
    text:option.message
  }

  await transporter.sendMail(emailoption)
}

module.exports=sendemail;